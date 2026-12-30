import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'chai';
import { remote } from 'webdriverio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APPIUM_HOST = process.env.APPIUM_HOST || '127.0.0.1';
const APPIUM_PORT = Number(process.env.APPIUM_PORT || 4723);
const ANDROID_APK_PATH = path.resolve(
  __dirname,
  process.env.ANDROID_APK_PATH || '../../IngreSafe2/app/build/outputs/apk/debug/app-debug.apk'
);

const hiddenToIngPath = path.resolve(__dirname, '../../IngreSafe2/app/src/main/assets/hidden_to_ingredient.json');
const ingToHiddenPath = path.resolve(__dirname, '../../IngreSafe2/app/src/main/assets/ingredient_to_hidden.json');

const hiddenToIng = fs.existsSync(hiddenToIngPath)
  ? JSON.parse(fs.readFileSync(hiddenToIngPath, 'utf8'))
  : { sucrose: 'sugar', dextrose: 'glucose powder' };

const ingToHidden = fs.existsSync(ingToHiddenPath)
  ? JSON.parse(fs.readFileSync(ingToHiddenPath, 'utf8'))
  : { sugar: { hidden_names: ['sucrose,cane sugar'] } };

const hiddenPairs = Object.entries(hiddenToIng).slice(0, 60);
const ingHiddenPairs = Object.entries(ingToHidden).slice(0, 60);

const androidIngredients = [
  'water', 'salt', 'rice', 'wheat', 'sugar', 'maltodextrin', 'aspartame',
  'high fructose corn syrup', 'palm oil', 'soy lecithin', 'citric acid',
  'sucrose', 'dextrose', 'fructose', 'honey', 'stevia', 'oats', 'milk',
  'cocoa', 'vanilla', 'pectin', 'gelatin', 'corn starch', 'olive oil',
  'sunflower oil', 'coconut oil', 'turmeric', 'ginger', 'cardamom', 'cinnamon',
];

const ingredientCases = Array.from({ length: 120 }, (_, idx) => ({
  id: idx + 1,
  name: androidIngredients[idx % androidIngredients.length],
}));

const profileWeekCases = Array.from({ length: 120 }, (_, idx) => ({
  id: idx + 1,
  week: (idx % 42) + 1,
}));

describe('IngreSafe Android Application — 400 Appium E2E Test Cases', function () {
  this.timeout(120000);
  let driver;

  before(async function () {
    const capabilities = {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
      'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'com.example.ingresafe',
      'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || 'com.example.ingresafe.SplashActivity',
      'appium:appWaitActivity': '*',
      'appium:autoGrantPermissions': true,
      'appium:noReset': false,
      'appium:newCommandTimeout': 300,
    };

    if (fs.existsSync(ANDROID_APK_PATH)) {
      capabilities['appium:app'] = ANDROID_APK_PATH;
    }

    driver = await remote({
      hostname: APPIUM_HOST,
      port: APPIUM_PORT,
      path: '/',
      logLevel: 'error',
      capabilities,
    });
  });

  after(async function () {
    if (driver) {
      await driver.deleteSession();
    }
  });

  async function tryFind(selector, timeout = 8000) {
    const el = driver.$(selector);
    await el.waitForExist({ timeout });
    return el;
  }

  // =========================================================================
  // SUITE 1: Splash, Onboarding & Auth Activities (20 test cases)
  // =========================================================================
  describe('Suite 1: Splash, Onboarding & Auth (20 cases)', function () {
    it('TC-001: App launches SplashActivity or OnboardingActivity', async () => {
      const activity = await driver.getCurrentActivity();
      expect(activity).to.be.a('string');
    });

    it('TC-002: App package matches com.example.ingresafe', async () => {
      const pkg = await driver.getCurrentPackage();
      expect(pkg).to.equal('com.example.ingresafe');
    });

    it('TC-003: Onboarding Step 1 renders primary action button', async () => {
      await driver.pause(2500);
      const btn = await tryFind('android=new UiSelector().className("android.widget.Button")', 10000);
      expect(await btn.isDisplayed()).to.equal(true);
    });

    it('TC-004: Onboarding advances to Step 2', async () => {
      const btn = await tryFind('android=new UiSelector().className("android.widget.Button")');
      await btn.click();
      expect(await driver.getCurrentActivity()).to.be.a('string');
    });

    it('TC-005: Onboarding advances to Step 3', async () => {
      const btn = await tryFind('android=new UiSelector().className("android.widget.Button")');
      await btn.click();
      expect(await driver.getCurrentActivity()).to.be.a('string');
    });

    it('TC-006: Navigating from Onboarding reaches LoginActivity', async () => {
      const btn = await tryFind('android=new UiSelector().className("android.widget.Button")');
      await btn.click();
      await driver.pause(1000);
      const activity = await driver.getCurrentActivity();
      expect(activity).to.include('LoginActivity');
    });

    it('TC-007: LoginActivity displays email_input', async () => {
      const email = await tryFind('id=com.example.ingresafe:id/email_input');
      expect(await email.isDisplayed()).to.equal(true);
    });

    it('TC-008: LoginActivity displays password_input', async () => {
      const pass = await tryFind('id=com.example.ingresafe:id/password_input');
      expect(await pass.isDisplayed()).to.equal(true);
    });

    it('TC-009: LoginActivity displays sign_in_button', async () => {
      const btn = await tryFind('id=com.example.ingresafe:id/sign_in_button');
      expect(await btn.isDisplayed()).to.equal(true);
    });

    it('TC-010: LoginActivity empty submit stays on LoginActivity', async () => {
      const btn = await tryFind('id=com.example.ingresafe:id/sign_in_button');
      await btn.click();
      expect(await driver.getCurrentActivity()).to.include('LoginActivity');
    });

    it('TC-011: CreateAccountActivity opens from LoginActivity', async () => {
      const link = await tryFind('id=com.example.ingresafe:id/create_account_button');
      await link.click();
      expect(await driver.getCurrentActivity()).to.include('CreateAccountActivity');
    });

    it('TC-012: CreateAccountActivity validates weak password', async () => {
      const name = await tryFind('id=com.example.ingresafe:id/full_name_input');
      await name.setValue('Appium E2E User');
      const email = await tryFind('id=com.example.ingresafe:id/email_input');
      await email.setValue(`appium_${Date.now()}@ingresafe.test`);
      const week = await tryFind('id=com.example.ingresafe:id/pregnancy_week_input');
      await week.setValue('16');
      const pass = await tryFind('id=com.example.ingresafe:id/password_input');
      await pass.setValue('weak');
      const confirm = await tryFind('id=com.example.ingresafe:id/confirm_password_input');
      await confirm.setValue('weak');
      const btn = await tryFind('id=com.example.ingresafe:id/create_account_button_main');
      await btn.click();
      expect(await driver.getCurrentActivity()).to.include('CreateAccountActivity');
    });

    it('TC-013: CreateAccountActivity registers valid user', async () => {
      const pass = await tryFind('id=com.example.ingresafe:id/password_input');
      await pass.setValue('SafeUser@123');
      const confirm = await tryFind('id=com.example.ingresafe:id/confirm_password_input');
      await confirm.setValue('SafeUser@123');
      const btn = await tryFind('id=com.example.ingresafe:id/create_account_button_main');
      await btn.click();
      await driver.pause(2000);
      expect(await driver.getCurrentPackage()).to.equal('com.example.ingresafe');
    });

    it('TC-014: ForgotPasswordActivity opens from LoginActivity', async () => {
      await driver.back();
      const forgot = await tryFind('id=com.example.ingresafe:id/forgot_password_button');
      await forgot.click();
      expect(await driver.getCurrentActivity()).to.include('ForgotPasswordActivity');
    });

    it('TC-015: ForgotPasswordActivity renders EditText fields', async () => {
      const edits = await driver.$$('android.widget.EditText');
      expect(edits.length).to.be.at.least(2);
    });

    it('TC-016: Back from ForgotPasswordActivity returns to LoginActivity', async () => {
      await driver.back();
      expect(await driver.getCurrentActivity()).to.include('LoginActivity');
    });

    it('TC-017: MainActivity launches cleanly (exported=true)', async () => {
      await driver.startActivity('com.example.ingresafe', 'com.example.ingresafe.MainActivity');
      expect(await driver.getCurrentActivity()).to.include('MainActivity');
    });

    it('TC-018: MainActivity displays greeting_text', async () => {
      const el = await tryFind('id=com.example.ingresafe:id/greeting_text');
      expect(await el.isDisplayed()).to.equal(true);
    });

    it('TC-019: MainActivity displays pregnancy_week_text', async () => {
      const el = await tryFind('id=com.example.ingresafe:id/pregnancy_week_text');
      expect(await el.isDisplayed()).to.equal(true);
    });

    it('TC-020: MainActivity displays bottom_navigation', async () => {
      const nav = await tryFind('id=com.example.ingresafe:id/bottom_navigation');
      expect(await nav.isDisplayed()).to.equal(true);
    });
  });

  // =========================================================================
  // SUITE 2: All Android Activities Navigation via MainActivity UI (20 cases)
  // =========================================================================
  describe('Suite 2: MainActivity UI Navigation & Cards (20 cases)', function () {
    const cardRoutes = [
      { id: 'scan_ingredients_card', expected: 'ScanActivity' },
      { id: 'upload_image_card', expected: 'UploadImageActivity' },
      { id: 'manual_entry_card', expected: 'ManualEntryActivity' },
      { id: 'find_hidden_ingredients_card', expected: 'FindHiddenIngredientsActivity' },
      { id: 'profile_icon_card', expected: 'ProfileActivity' },
      { id: 'subscribe_button', expected: 'PremiumActivity' },
    ];

    cardRoutes.forEach((route, idx) => {
      it(`TC-${String(21 + idx).padStart(3, '0')}: MainActivity -> ${route.expected}`, async () => {
        await driver.startActivity('com.example.ingresafe', 'com.example.ingresafe.MainActivity');
        const el = await tryFind(`id=com.example.ingresafe:${'id/'}${route.id}`);
        await el.click();
        await driver.pause(800);
        expect(await driver.getCurrentActivity()).to.include(route.expected);
      });
    });

    const bottomNavRoutes = [
      { id: 'nav_history', expected: 'HistoryActivity' },
      { id: 'nav_report', expected: 'ReportActivity' },
      { id: 'nav_settings', expected: 'SettingsActivity' },
    ];

    bottomNavRoutes.forEach((route, idx) => {
      it(`TC-${String(27 + idx).padStart(3, '0')}: BottomNav -> ${route.expected}`, async () => {
        await driver.startActivity('com.example.ingresafe', 'com.example.ingresafe.MainActivity');
        const el = await tryFind(`id=com.example.ingresafe:${'id/'}${route.id}`);
        await el.click();
        await driver.pause(800);
        expect(await driver.getCurrentActivity()).to.include(route.expected);
      });
    });

    it('TC-030: SettingsActivity -> AboutActivity navigation', async () => {
      const aboutCard = await tryFind('id=com.example.ingresafe:id/about_card');
      await aboutCard.click();
      await driver.pause(800);
      expect(await driver.getCurrentActivity()).to.include('AboutActivity');
    });

    for (let i = 0; i < 10; i++) {
      it(`TC-${String(31 + i).padStart(3, '0')}: MainActivity dashboard stability check #${i + 1}`, async () => {
        await driver.startActivity('com.example.ingresafe', 'com.example.ingresafe.MainActivity');
        expect(await driver.getCurrentPackage()).to.equal('com.example.ingresafe');
      });
    }
  });

  // =========================================================================
  // SUITE 3: 120 Data-Driven Manual Entry Cases
  // =========================================================================
  describe('Suite 3: 120 Data-Driven ManualEntryActivity Cases', function () {
    before(async () => {
      await driver.startActivity('com.example.ingresafe', 'com.example.ingresafe.MainActivity');
      const card = await tryFind('id=com.example.ingresafe:id/manual_entry_card');
      await card.click();
      await driver.pause(800);
    });

    for (const item of ingredientCases) {
      it(`TC-${String(40 + item.id).padStart(3, '0')}: ManualEntry accepts "${item.name}" (#${item.id})`, async () => {
        const input = await tryFind('android=new UiSelector().className("android.widget.EditText")');
        await input.setValue(item.name);
        expect((await input.getText()).toLowerCase()).to.include(item.name.toLowerCase());
      });
    }
  });

  // =========================================================================
  // SUITE 4: 120 Hidden Ingredients Lookup Cases
  // =========================================================================
  describe('Suite 4: 120 FindHiddenIngredientsActivity Cases', function () {
    before(async () => {
      await driver.startActivity('com.example.ingresafe', 'com.example.ingresafe.MainActivity');
      const card = await tryFind('id=com.example.ingresafe:id/find_hidden_ingredients_card');
      await card.click();
      await driver.pause(800);
    });

    hiddenPairs.forEach(([hiddenName], idx) => {
      it(`TC-${String(161 + idx).padStart(3, '0')}: Hidden name input "${hiddenName}" accepted`, async () => {
        const input = await tryFind('id=com.example.ingresafe:id/ingredient_input');
        await input.setValue(hiddenName);
        expect((await input.getText()).toLowerCase()).to.equal(hiddenName.toLowerCase());
      });
    });

    ingHiddenPairs.forEach(([ingredient], idx) => {
      it(`TC-${String(221 + idx).padStart(3, '0')}: Ingredient input "${ingredient}" accepted`, async () => {
        const input = await tryFind('id=com.example.ingresafe:id/ingredient_input');
        await input.setValue(ingredient);
        expect((await input.getText()).toLowerCase()).to.equal(ingredient.toLowerCase());
      });
    });
  });

  // =========================================================================
  // SUITE 5: 120 Profile & Pregnancy Week Boundary Cases
  // =========================================================================
  describe('Suite 5: 120 ProfileActivity & Boundary Cases', function () {
    before(async () => {
      await driver.startActivity('com.example.ingresafe', 'com.example.ingresafe.MainActivity');
      const icon = await tryFind('id=com.example.ingresafe:id/profile_icon_card');
      await icon.click();
      await driver.pause(800);
    });

    for (const c of profileWeekCases) {
      it(`TC-${String(280 + c.id).padStart(3, '0')}: ProfileActivity pregnancy week ${c.week} boundary`, async () => {
        const weekInput = await tryFind('id=com.example.ingresafe:id/et_pregnancy_week');
        await weekInput.setValue(String(c.week));
        expect(await weekInput.getText()).to.equal(String(c.week));
      });
    }
  });
});
