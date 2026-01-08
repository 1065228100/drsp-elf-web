// eslint-disable no-empty-label
import Layout from '@/views/layout/Layout'
import Error404 from '@/views/error/404'
import Error401 from '@/views/error/401'
import Login from '@/views/login/Login'
import MiddlePage from '@/views/middlePage/index'
import LoginEmpty from '@/views/empty/loginEmpty'
const PasswordChange = () => import('@/views/account/passwordChange')
const OutsourceRegister = () => import('@/views/account/outsourceRegister')

/**
 * @2019/4/18
 * @author: huiming
 * desc:  这里面是默认所有权限都有的路由 依次介绍一下所有的属性 path name component不介绍了
 * 加这些额外的参数主要还是给左侧的sidebar用的
 * 1. hidden 表示不将该路由加载到左侧的栏
 * 2. name 正常来说没有hidden属性必须要有name属性，这个是左侧栏的的名字
 * 3. alwaysShow， 如果设置了这个属性，不管其子路由有没有，这一栏都会显示（用处不大，建议别设置）
 * 4. extendHidden: 当直接点非隐藏的只有一个时候，直接连接到直接点的页面
 * 5. mate: {
        roles: ["admin", "editor"]  访问权限
        title: 将改变网页的title，不设置默认为项目名
        tagName: 顶部tag标签显示的名字(确实显示 title， 二者全部缺失不会加到tag上)
        icon： iconfont图标  建议所有一级设置，二级不要设置
        fixTag: 固定缓存标签页,
      }
 */

export default [
  {
    path: '/login',
    component: LoginEmpty,
    hidden: true,
    children: [
      {
        path: '',
        component: Login,
        name: 'Login',
        meta: { title: '登录' }
      }
    ]
  },
  {
    path: '/middlePage',
    component: MiddlePage,
    hidden: true
  },
  {
    path: '/account',
    hidden: true,
    component: LoginEmpty,
    children: [
      {
        path: 'password_change',
        component: PasswordChange,
        name: 'PasswordChange',
        meta: { title: '修改密码' }
      },
      {
        path: 'outsource_register',
        component: OutsourceRegister,
        name: 'OutsourceRegister',
        meta: { title: '外包商注册' }
      }
    ]
  },
  {
    path: '/404',
    component: Error404,
    hidden: true,
    meta: {
      title: '404错误'
    }
  },
  {
    path: '/401',
    component: Error401,
    hidden: true,
    meta: {
      title: '401错误'
    }
  },
  {
    path: '/error',
    component: Layout,
    hidden: true,
    meta: {
      title: '401错误',
      icon: '401'
    },
    children: [
      {
        path: '401',
        component: Error404,
        name: 'Page401',
        meta: { title: 'page401', noCache: true }
      }
    ]
  }
]
