const {defineConfig}=require('@playwright/test')
module.exports=defineConfig({
 testDir:'./browser', workers:1,
 use:{baseURL:process.env.BASE_URL||'http://127.0.0.1:3211',channel:process.env.CHANNEL},
 webServer:process.env.BASE_URL?undefined:{command:'npm start -- -p 3211',port:3211}
})
