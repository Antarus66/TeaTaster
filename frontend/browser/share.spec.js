const {test,expect}=require('@playwright/test')
const {fixture,write}=require('./fixture')
test.skip(!process.env.MOCK_OAUTH)
async function share(page,path){
 await page.goto(path)
 await page.getByText('Share',{exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('notes')
 await page.getByText('Get permanent link').click()
 const url=await page.getByLabel('Public URL').inputValue()
 await page.getByText('Copy link').click()
 await expect(page.getByRole('status')).toBeVisible()
 await page.getByText('Close',{exact:true}).click()
 return url
}
test('permanent URL survives reopening',async({page})=>{
 const {path}=await fixture(page)
 const url=await share(page,path)
 expect(await share(page,path)).toEqual(url)
})
