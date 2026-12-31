import {expect,test,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test('signed-out requests cannot read a list',async({page,request})=>{
 await page.goto('/')
 await expect(page).toHaveURL(/\/login$/)
 expect((await request.get('/api/workspace')).status()).toBe(401)
 for(const origin of ['null','https://unrelated.invalid']){
  expect((await request.post('/api/account',{headers:{Origin:origin},data:{action:'logout'}})).status()).toBe(403)
 }
})
test('registration and recovery have named fields and keyboard navigation',async({page})=>{
 await page.goto('/login')
 await page.getByRole('button',{name:'Create an account'}).press('Enter')
 await expect(page.getByLabel('Your name')).toBeVisible()
 await page.getByRole('button',{name:'Sign in'}).click()
 await page.getByText('Forgot password?').press('Enter')
 await expect(page.getByRole('textbox',{name:'Email'})).toBeVisible()
})
