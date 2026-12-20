const {test,expect}=require('@playwright/test')
test.beforeEach(async({page})=>{
 await page.route('**/api/auth/session',route=>route.fulfill({json:{}}))
})
test('guest starts',async({page})=>{
 await page.goto('/')
 await page.getByText('Start a degustation').click()
 await expect(page.locator('.sunburst-viz svg')).toHaveCount(1)
 await expect(page.getByText('Sign in')).toBeVisible()
})
