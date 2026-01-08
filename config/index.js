/*
 * @Author: JPF
 * @Date: 2024-11-15 12:45:35
 * @LastEditors: JPF
 * @LastEditTime: 2024-11-21 10:57:25
 * @Description:
 */

// Template version: 1.3.1
// see http://vuejs-templates.github.io/webpack for documentation.
const devEnv = require('../config/dev.env')
const path = require('path')

// const devPath = 'http://tservice.imyxg.com:7004/'
// const devPath = 'http://192.170.98.106:8888/' // keke环境
// const devPath = 'http://192.168.1.128:8887/' // 开发环境
const devPath = 'https://tdrsp-operation.imyxg.com/api/'
// const devPath = 'https://drsp-operation.imyxg.com/api/'
const aiHelperPath = 'https://test.jcxxy.cn:8443/'
// const drspPath = 'http://192.170.98.106:8888/' // keke环境
// const drspPath = 'http://192.168.1.128:8887/' // 开发环境
const drspPath = 'https://tdrsp-operation.imyxg.com/api/'
// const drspPath = 'https://drsp-operation.imyxg.com/api/'
const yapiPath = 'http://112.124.128.200:8093/mock/17/'
const mockPath = 'http://0.0.0.0:3006/api'

let targetPath = devPath
let targetPath2 = aiHelperPath
devEnv.MOCK && (targetPath = mockPath)

devEnv.YAPI && (targetPath = yapiPath)

console.log('proxy ip: ', targetPath)
module.exports = {
  dev: {
    // Paths
    assetsSubDirectory: 'static',
    assetsPublicPath: '/',
    proxyTable: {
      '/drspPathApi/': {
        //代理地址
        target: drspPath, //需要代理的地址
        changeOrigin: true, //是否跨域
        secure: false,
        pathRewrite: {
          '^/drspPathApi': '/' //本身的接口地址没有 '/api' 这种通用前缀，所以要rewrite，如果本身有则去掉
        }
      },
      '/api/': {
        //代理地址
        target: targetPath, //需要代理的地址
        changeOrigin: true, //是否跨域
        secure: false,
        pathRewrite: {
          '^/api': '/' //本身的接口地址没有 '/api' 这种通用前缀，所以要rewrite，如果本身有则去掉
        }
      },
      '/aiHelper/': {
        //代理地址
        target: targetPath2, //需要代理的地址
        changeOrigin: true, //是否跨域
        secure: false,
        pathRewrite: {
          '^/aiHelper': '/' //本身的接口地址没有 '/api' 这种通用前缀，所以要rewrite，如果本身有则去掉
        }
      }
    },

    // Various Dev Server settings
    host: '0.0.0.0', //'192.168.8.53', // can be overwritten by process.env.HOST
    port: 8783, // can be overwritten by process.env.PORT, if port is in use, a free one will be determined
    autoOpenBrowser: false,
    errorOverlay: true,
    notifyOnErrors: true,
    poll: false, // https://webpack.js.org/configuration/dev-server/#devserver-watchoptions-

    // Use Eslint Loader?
    // If true, your code will be linted during bundling and
    // linting errors and warnings will be shown in the console.
    useEslint: false,
    // If true, eslint errors and warnings will also be shown in the error overlay
    // in the browser.
    showEslintErrorsInOverlay: false,

    /**
     * Source Maps
     */

    // https://webpack.js.org/configuration/devtool/#development
    // devtool: 'cheap-module-eval-source-map',
    // devtool: 'inline-source-map',
    devtool: 'eval',
    // If you have problems debugging vue-files in devtools,
    // set this to false - it *may* help
    // https://vue-loader.vuejs.org/en/options.html#cachebusting
    cacheBusting: true,

    cssSourceMap: true
  },

  build: {
    // Template for index.html
    index: path.resolve(__dirname, '../dist/index.html'),

    // Paths
    assetsRoot: path.resolve(__dirname, '../dist'),
    assetsSubDirectory: 'static',
    assetsPublicPath: '/',

    /**
     * Source Maps
     */

    productionSourceMap: false,
    // https://webpack.js.org/configuration/devtool/#production
    devtool: false,

    // Gzip off by default as many popular static hosts such as
    // Surge or Netlify already gzip all static assets for you.
    // Before setting to `true`, make sure to:
    // npm install --save-dev compression-webpack-plugin
    productionGzip: false,
    productionGzipExtensions: ['js', 'css'],

    // Run the build command with an extra argument to
    // View the bundle analyzer report after build finishes:
    // `npm run build --report`
    // Set to `true` or `false` to always turn it on or off
    bundleAnalyzerReport: process.env.npm_config_report
  }
}
