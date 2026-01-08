# 亿安防

> node推荐版号为：12.18.3
> 技术栈：vue2.6全家桶

## Build Setup

``` bash
#node建议版号为12.18.3
# install dependencies
npm install
# 如果您在install过程中遇到node-gyp版本不对的情况，那可能是电脑存在与该项目sass不一致的python版本，可以试试以下操作
npm install -g mirror-config-china --registry=http://registry.npm.taobao.org
npm install node-sass
npm install

# serve with hot reload at localhost:8080
npm run dev

# build for production with minification
npm run build

# build for production and view the bundle analyzer report
npm run build --report
```

For a detailed explanation on how things work, check out the [guide](http://vuejs-templates.github.io/webpack/) and [docs for vue-loader](http://vuejs.github.io/vue-loader).


### sync-dist.js 
```
dist代码仓库和源代码仓库目录结构
C:/Users/DELL/Desktop/(项目名称)/
  ├── dist/                        // 当前项目的 dist 目录（源目录）
  ├── sync-dist.js                 // 执行的脚本

C:/Users/DELL/Desktop/(项目名称)-dist/
  ├── .git/                        // Git 仓库相关文件（如果已存在）
  ├── dist/                        // 更新后的 dist 目录（已复制源目录内容）

npm run deploy:test：执行 node sync-dist.js test，将项目同步到测试环境(test 分支)
npm run deploy:production：执行 node sync-dist.js production，将项目同步到生产环境(master 分支)
```