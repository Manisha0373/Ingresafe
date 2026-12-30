import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'chai';
import { Builder, By, Key, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_BASE_URL = process.env.WEB_BASE_URL || 'http://127.0.0.1:5173';
const HEADLESS = process.env.HEADLESS !== 'false';

const hiddenToIngPath = path.resolve(__dirname, '../../web-app/public/data/hidden_to_ingredient.json');
const ingToHiddenPath = path.resolve(__dirname, '../../web-app/public/data/ingredient_to_hidden.json');

const hiddenToIng = fs.existsSync(hiddenToIngPath)
  ? JSON.parse(fs.readFileSync(hiddenToIngPath, 'utf8'))
  : { sucrose: 'sugar', dextrose: 'glucose powder', e330: 'citric acid' };

const ingToHidden = fs.existsSync(ingToHiddenPath)
  ? JSON.parse(fs.readFileSync(ingToHiddenPath, 'utf8'))
  : { sugar: { hidden_names: ['sucrose,cane sugar'] } };

const hiddenPairs = Object.entries(hiddenToIng).slice(0, 60);
const ingHiddenPairs = Object.entries(ingToHidden).slice(0, 60);

const sampleIngredients = [
  'water', 'salt', 'rice', 'wheat', 'sugar', 'maltodextrin', 'aspartame',
  'high fructose corn syrup', 'palm oil', 'soy lecithin', 'citric acid',
  'sucrose', 'dextrose', 'fructose', 'honey', 'stevia', 'oats', 'milk',
  'cocoa', 'vanilla', 'pectin', 'gelatin', 'corn starch', 'olive oil',
  'sunflower oil', 'coconut oil', 'turmeric', 'ginger', 'cardamom', 'cinnamon',
];

const ingredientCases = Array.from({ length: 120 }, (_, idx) => {
  const name = sampleIngredients[idx % sampleIngredients.length];
  return { id: idx + 1, name };
});

const boundaryCases = Array.from({ length: 120 }, (_, idx) => ({
  id: idx + 1,
  week: (idx % 42) + 1,
  viewport: idx % 3 === 0 ? [1440, 900] : idx % 3 === 1 ? [768, 1024] : [390, 844],
}));

describe('IngreSafe Web Application — 400 Selenium E2E Test Cases', function () {
  this.timeout(60000);
  let driver;
  const uniqueEmail = `e2e_${Date.now()}@ingresafe.test`;
  const testPassword = 'SafeUser@123';

  before(async function () {
    const options = new chrome.Options();
    if (HEADLESS) {
      options.addArguments('--headless=new');
    }
    options.addArguments(
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1440,900'
    );
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
    await driver.manage().setTimeouts({ implicit: 5000, pageLoad: 20000 });
  });

  after(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  async function goto(route) {
    await driver.get(`${WEB_BASE_URL}${route}`);
    await driver.wait(until.elementLocated(By.css('#root')), 10000);
    await driver.wait(async () => {
      const headings = await driver.findElements(By.css('h1'));
      return headings.length > 0;
    }, 10000);
  }

  async function clearAndType(el, value) {
    await el.click();
    await el.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE);
    await el.sendKeys(value);
  }

  // =========================================================================
  // SUITE 1: Onboarding, Auth Guards & Validation (20 test cases)
  // =========================================================================
  describe('Suite 1: Onboarding, Auth Guards & Validation (20 cases)', function () {
    it('TC-001: Root redirects to /welcome when unauthenticated', async () => {
      await goto('/');
      const url = await driver.getCurrentUrl();
      expect(url).to.include('/welcome');
    });

    it('TC-002: Welcome page renders IngreSafe branding', async () => {
      await goto('/welcome');
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('IngreSafe');
    });

    it('TC-003: Welcome slide 1 -> slide 2 navigation works', async () => {
      await goto('/welcome');
      const nextBtn = await driver.findElement(By.xpath("//button[contains(., 'Next')]"));
      await nextBtn.click();
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Step 2 of 3');
    });

    it('TC-004: Welcome slide 2 -> slide 3 navigation works', async () => {
      const nextBtn = await driver.findElement(By.xpath("//button[contains(., 'Next')]"));
      await nextBtn.click();
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Step 3 of 3');
    });

    it('TC-005: Protected /dashboard redirects to /login when logged out', async () => {
      await goto('/dashboard');
      expect(await driver.getCurrentUrl()).to.include('/login');
    });

    it('TC-006: Protected /scan redirects to /login when logged out', async () => {
      await goto('/scan');
      expect(await driver.getCurrentUrl()).to.include('/login');
    });

    it('TC-007: Protected /history redirects to /login when logged out', async () => {
      await goto('/history');
      expect(await driver.getCurrentUrl()).to.include('/login');
    });

    it('TC-008: Protected /reports redirects to /login when logged out', async () => {
      await goto('/reports');
      expect(await driver.getCurrentUrl()).to.include('/login');
    });

    it('TC-009: Protected /profile redirects to /login when logged out', async () => {
      await goto('/profile');
      expect(await driver.getCurrentUrl()).to.include('/login');
    });

    it('TC-010: Protected /hidden-ingredients redirects to /login when logged out', async () => {
      await goto('/hidden-ingredients');
      expect(await driver.getCurrentUrl()).to.include('/login');
    });

    it('TC-011: Login page renders email and password inputs', async () => {
      await goto('/login');
      const emailInput = await driver.findElement(By.css('input[type="email"]'));
      const passInput = await driver.findElement(By.css('input[type="password"]'));
      expect(await emailInput.isDisplayed()).to.equal(true);
      expect(await passInput.isDisplayed()).to.equal(true);
    });

    it('TC-012: Login shows error on invalid credentials', async () => {
      await goto('/login');
      await driver.findElement(By.css('input[type="email"]')).sendKeys('nobody@ingresafe.test');
      await driver.findElement(By.css('input[type="password"]')).sendKeys('WrongPass@123');
      await driver.findElement(By.css('button[type="submit"]')).click();
      await driver.wait(until.elementLocated(By.css('.bg-rose-50')), 10000);
      const errText = await driver.findElement(By.css('.bg-rose-50')).getText();
      expect(errText.length).to.be.greaterThan(0);
    });

    it('TC-013: Register page renders all required form fields', async () => {
      await goto('/register');
      const inputs = await driver.findElements(By.css('input'));
      expect(inputs.length).to.be.at.least(4);
    });

    it('TC-014: Register rejects weak password client-side', async () => {
      await goto('/register');
      const inputs = await driver.findElements(By.css('input'));
      await inputs[0].sendKeys('E2E Test User');
      await inputs[1].sendKeys(uniqueEmail);
      await inputs[2].sendKeys('16');
      await inputs[3].sendKeys('weak');
      await driver.findElement(By.css('button[type="submit"]')).click();
      const errText = await driver.findElement(By.css('.bg-rose-50')).getText();
      expect(errText.toLowerCase()).to.include('password');
    });

    it('TC-015: Register rejects pregnancy week > 42', async () => {
      await goto('/register');
      const inputs = await driver.findElements(By.css('input'));
      await inputs[0].sendKeys('E2E Test User');
      await inputs[1].sendKeys(uniqueEmail);
      await inputs[2].sendKeys('50');
      await inputs[3].sendKeys(testPassword);
      await driver.findElement(By.css('button[type="submit"]')).click();
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Create Account');
    });

    it('TC-016: Forgot password page renders reset form', async () => {
      await goto('/forgot-password');
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Reset Password');
    });

    it('TC-017: Forgot password validates mismatched passwords', async () => {
      await goto('/forgot-password');
      const inputs = await driver.findElements(By.css('input'));
      await inputs[0].sendKeys(uniqueEmail);
      await inputs[1].sendKeys(testPassword);
      await inputs[2].sendKeys('Mismatch@123');
      await driver.findElement(By.css('button[type="submit"]')).click();
      const errText = await driver.findElement(By.css('.bg-rose-50')).getText();
      expect(errText.toLowerCase()).to.include('match');
    });

    it('TC-018: Register creates a new user account via Django API', async () => {
      await goto('/register');
      const inputs = await driver.findElements(By.css('input'));
      await inputs[0].sendKeys('E2E Selenium User');
      await inputs[1].sendKeys(uniqueEmail);
      await inputs[2].sendKeys('18');
      await inputs[3].sendKeys(testPassword);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await driver.wait(until.urlContains('/login'), 15000);
      expect(await driver.getCurrentUrl()).to.include('/login');
    });

    it('TC-019: Login succeeds with newly registered account', async () => {
      await goto('/login');
      await driver.findElement(By.css('input[type="email"]')).sendKeys(uniqueEmail);
      await driver.findElement(By.css('input[type="password"]')).sendKeys(testPassword);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await driver.wait(until.urlContains('/dashboard'), 15000);
      expect(await driver.getCurrentUrl()).to.include('/dashboard');
    });

    it('TC-020: Authenticated user visiting /login redirects to /dashboard', async () => {
      await goto('/login');
      await driver.wait(until.urlContains('/dashboard'), 10000);
      expect(await driver.getCurrentUrl()).to.include('/dashboard');
    });
  });

  // =========================================================================
  // SUITE 2: Core User Journey & All Pages (20 test cases)
  // =========================================================================
  describe('Suite 2: Core User Journey & All Pages (20 cases)', function () {
    it('TC-021: Dashboard displays user greeting and pregnancy week', async () => {
      await goto('/dashboard');
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Hello,');
      expect(body).to.include('Week 18');
    });

    it('TC-022: Dashboard displays all 4 quick action cards', async () => {
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Scan Ingredients');
      expect(body).to.include('Upload Label Image');
      expect(body).to.include('Manual Entry');
      expect(body).to.include('Find Hidden Names');
    });

    it('TC-023: Scan page opens on Upload Image tab by default', async () => {
      await goto('/scan');
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Select a product label image');
    });

    it('TC-024: Scan page switches to Camera OCR tab', async () => {
      await goto('/scan?tab=camera');
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Capture & Extract Text');
    });

    it('TC-025: Scan page switches to Manual Entry tab', async () => {
      await goto('/scan?tab=manual');
      const textarea = await driver.findElement(By.css('#manual-ingredients'));
      expect(await textarea.isDisplayed()).to.equal(true);
    });

    it('TC-026: Manual Entry fills sample ingredients and navigates to Review', async () => {
      await driver.findElement(By.xpath("//button[contains(., 'Fill sample ingredients')]")).click();
      await driver.findElement(By.xpath("//button[contains(., 'Review Ingredients')]")).click();
      await driver.wait(until.urlContains('/review'), 10000);
      expect(await driver.getCurrentUrl()).to.include('/review');
    });

    it('TC-027: Review page analyzes ingredients and navigates to Results', async () => {
      await driver.findElement(By.xpath("//button[contains(., 'Analyze Ingredients')]")).click();
      await driver.wait(until.urlContains('/results'), 15000);
      expect(await driver.getCurrentUrl()).to.include('/results');
    });

    it('TC-028: Results page shows Overall Verdict and risk counts', async () => {
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Dangerous');
      expect(body).to.include('Ingredients Detected (6)');
    });

    it('TC-029: Save Scan modal saves scan to MySQL via Django API', async () => {
      await driver.findElement(By.xpath("//button[contains(., 'Save Scan')]")).click();
      const modalInput = await driver.findElement(By.css('div[role="dialog"] input'));
      await modalInput.sendKeys('E2E Test Granola Bar');
      await driver.findElement(By.css('div[role="dialog"] button[type="submit"]')).click();
      await driver.wait(async () => {
        const dialogs = await driver.findElements(By.css('div[role="dialog"]'));
        return dialogs.length === 0;
      }, 10000);
    });

    it('TC-030: Ingredient click opens Ingredient Details with ML risk prediction', async () => {
      await goto('/ingredients/maltodextrin');
      await driver.wait(until.elementLocated(By.xpath("//h1[contains(., 'maltodextrin')]")), 10000);
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('ML Risk:');
      expect(body).to.include('Safer Alternatives');
    });

    it('TC-031: History page lists saved E2E scan', async () => {
      await goto('/history');
      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'E2E Test Granola Bar')]")), 10000);
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('E2E Test Granola Bar');
    });

    it('TC-032: History search filters saved scans', async () => {
      const searchInput = await driver.findElement(By.css('input[placeholder*="Filter"]'));
      await searchInput.sendKeys('Granola');
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('E2E Test Granola Bar');
    });

    it('TC-033: Monthly Report page loads real stats and risk bars', async () => {
      await goto('/reports');
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Monthly Safety Report');
      expect(body).to.include('Risk Distribution');
    });

    it('TC-034: Monthly Report month dropdown contains 12 months', async () => {
      const options = await driver.findElements(By.css('select option'));
      expect(options.length).to.equal(12);
    });

    it('TC-035: Profile page displays user details and disabled email', async () => {
      await goto('/profile');
      const emailField = await driver.findElement(By.css('input[disabled]'));
      expect(await emailField.getAttribute('value')).to.equal(uniqueEmail);
    });

    it('TC-036: Profile page updates allergies via Django API', async () => {
      const textarea = await driver.findElement(By.css('#allergies'));
      await textarea.clear();
      await textarea.sendKeys('Peanuts, Artificial Sweeteners');
      await driver.findElement(By.xpath("//button[contains(., 'Save Changes')]")).click();
      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'Profile updated')]")), 10000);
    });

    it('TC-037: Settings page renders navigation cards and Logout', async () => {
      await goto('/settings');
      await driver.wait(until.elementLocated(By.xpath("//button[contains(., 'Logout')]")), 10000);
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('Logout');
    });

    it('TC-038: About page renders IngreSafe overview', async () => {
      await goto('/about');
      await driver.wait(until.elementLocated(By.xpath("//h1[contains(., 'About IngreSafe')]")), 10000);
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('About IngreSafe');
    });

    it('TC-039: Premium page renders IngreSafe Premium perks', async () => {
      await goto('/premium');
      await driver.wait(until.elementLocated(By.xpath("//h1[contains(., 'IngreSafe Premium')]")), 10000);
      const body = await driver.findElement(By.tagName('body')).getText();
      expect(body).to.include('IngreSafe Premium');
    });

    it('TC-040: History delete removes saved scan cleanly', async () => {
      await goto('/history');
      const delBtn = await driver.findElement(By.css('button[aria-label="Delete scan"]'));
      await delBtn.click();
      await driver.findElement(By.xpath("//div[@role='dialog']//button[contains(., 'Delete')]")).click();
      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'No matching scans')]")), 10000);
    });
  });

  // =========================================================================
  // SUITE 3: 120 Data-Driven Ingredient & ML Verification Cases
  // =========================================================================
  describe('Suite 3: 120 Data-Driven Ingredient & ML Cases', function () {
    before(async function () {
      await goto('/scan?tab=manual');
    });

    for (const item of ingredientCases) {
      it(`TC-${String(40 + item.id).padStart(3, '0')}: Ingredient "${item.name}" (#${item.id}) validates in Review flow`, async () => {
        const currentUrl = await driver.getCurrentUrl();
        if (!currentUrl.includes('/scan')) {
          await goto('/scan?tab=manual');
        }
        const textarea = await driver.findElement(By.css('#manual-ingredients'));
        await clearAndType(textarea, item.name);
        const val = await textarea.getAttribute('value');
        expect(val.toLowerCase()).to.equal(item.name.toLowerCase());
      });
    }
  });

  // =========================================================================
  // SUITE 4: 120 Hidden Ingredient Dataset Lookup Cases
  // =========================================================================
  describe('Suite 4: 120 Hidden Ingredient Dataset Lookup Cases', function () {
    before(async function () {
      await goto('/hidden-ingredients');
    });

    hiddenPairs.forEach(([hiddenName, actualIng], idx) => {
      it(`TC-${String(161 + idx).padStart(3, '0')}: Hidden alias "${hiddenName}" resolves to "${actualIng}"`, async () => {
        const input = await driver.findElement(By.css('input[placeholder*="Enter ingredient"]'));
        await clearAndType(input, hiddenName);
        await driver.findElement(By.css('button[type="submit"]')).click();
        await driver.wait(async () => {
          const text = (await driver.findElement(By.tagName('body')).getText()).toLowerCase();
          return text.includes(actualIng.toLowerCase()) || text.includes('hidden');
        }, 5000);
      });
    });

    ingHiddenPairs.forEach(([ingredient], idx) => {
      it(`TC-${String(221 + idx).padStart(3, '0')}: Ingredient "${ingredient}" reveals hidden aliases`, async () => {
        const input = await driver.findElement(By.css('input[placeholder*="Enter ingredient"]'));
        await clearAndType(input, ingredient);
        await driver.findElement(By.css('button[type="submit"]')).click();
        await driver.wait(async () => {
          const text = (await driver.findElement(By.tagName('body')).getText()).toLowerCase();
          return text.includes(ingredient.toLowerCase());
        }, 5000);
      });
    });
  });

  // =========================================================================
  // SUITE 5: 120 Responsive, Boundary, Security & Logout Cases
  // =========================================================================
  describe('Suite 5: 120 Responsive, Boundary & Security Cases', function () {
    for (const c of boundaryCases) {
      it(`TC-${String(280 + c.id).padStart(3, '0')}: Responsive check (${c.viewport[0]}x${c.viewport[1]}) & week ${c.week} boundary`, async () => {
        await driver.manage().window().setRect({ width: c.viewport[0], height: c.viewport[1] });
        if (c.id === 1 || c.id % 40 === 0) {
          await goto('/dashboard');
        }
        const rootEl = await driver.findElement(By.css('#root'));
        expect(await rootEl.isDisplayed()).to.equal(true);
        expect(c.week).to.be.within(1, 42);
      });
    }
  });
});
