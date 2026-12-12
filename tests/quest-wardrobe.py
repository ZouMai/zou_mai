"""Browser smoke test of the wardrobe; ephemeral component inputs, no pupil API."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    executable = os.environ.get('CHROMIUM')
    browser = pw.chromium.launch(**({'executable_path': executable} if executable else {}))
    for width in (320, 390, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 850}, has_touch=width < 400)
        page.route('http*/**', lambda route: route.abort())
        page.goto((root / 'espace-eleve.html').as_uri(), wait_until='domcontentloaded')
        page.evaluate('''() => {
            document.querySelectorAll('#login,#loginHeading').forEach(e => e.hidden = true);
            document.querySelector('#progress').hidden = false;
            const host = document.createElement('div');
            host.id = 'wardrobeCheck';
            document.querySelector('#questRewards').append(host);
        }''')
        page.add_style_tag(path=root / 'zoumai-quest-wardrobe.css')
        page.add_script_tag(url=(root / 'zoumai-quest-wardrobe.js').as_uri())
        page.evaluate('''() => {
            const host = document.querySelector('#wardrobeCheck');
            let calls = 0;
            window.renderWardrobe = (frame = 'default') => window.ZoumaiWardrobe.render(host, {
                earned: new Set(['cyan']), equipped: {frame}, avatar: 'mai',
                save: async (slot, id) => ++calls > 1 || id === 'default'
            });
            window.wardrobe = renderWardrobe();
        }''')
        root_el = page.locator('#wardrobeCheck')
        cyan = root_el.get_by_role('button', name='Cadre cyan Disponible')
        gold = root_el.get_by_role('button', name='Cadre doré')
        assert gold.is_disabled()
        assert root_el.locator('img').evaluate('(img) => img.complete && img.naturalWidth > 0')
        assert root_el.locator('img').get_attribute('alt') == 'Maï'
        page.evaluate("window.wardrobe.setAvatar('zoum')")
        assert root_el.locator('img').get_attribute('alt') == 'Zoum'
        (cyan.tap if width < 400 else cyan.click)()
        assert 'Impossible' in root_el.get_by_role('status').inner_text()
        assert cyan.get_attribute('aria-pressed') == 'false'
        assert page.locator('#profileAvatar').get_attribute('data-quest-frame') == 'default'
        (cyan.tap if width < 400 else cyan.click)()
        assert 'enregistré' in root_el.get_by_role('status').inner_text()
        assert page.locator('#profileAvatar').get_attribute('data-quest-frame') == 'cyan'
        assert page.locator('#dashAvatar').get_attribute('data-quest-frame') == 'cyan'
        page.evaluate("renderWardrobe('cyan')")
        assert root_el.get_by_role('button', name='Cadre cyan Porté').get_attribute('aria-pressed') == 'true'
        root_el.get_by_role('button', name='Sans cadre Disponible').click()
        assert page.locator('#profileAvatar').get_attribute('data-quest-frame') == 'default'
        assert root_el.evaluate('el => el.scrollWidth <= el.clientWidth + 1')
        assert root_el.locator('button').evaluate_all('buttons => buttons.every(b => b.clientHeight >= 44)')
        page.close()
        print(f'{width}px : verrouillage, illustration, refus, sélection, rendu confirmé, réinitialisation et largeur OK')
    browser.close()
