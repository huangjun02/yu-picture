import type { Router } from 'vue-router'
import { message } from 'ant-design-vue'
import { useLoginUserStore } from '@/stores/loginUser'

const WHITE_LIST = ['/user/login', '/user/register', '/']

const isInWhiteList = (path: string): boolean =>
  WHITE_LIST.some((white) => path === white || path.startsWith(white + '/'))

function checkPathPermission(
  router: Router,
  path: string,
  loginUser: API.LoginUserVO,
): boolean {
  const isLoggedIn = !!loginUser.id

  if (isInWhiteList(path)) {
    return true
  }

  if (!isLoggedIn) {
    message.warning('请先登录')
    router.replace({ path: '/user/login', query: { redirect: path } })
    return false
  }

  if (path.startsWith('/admin') && loginUser.userRole !== 'admin') {
    message.error('无权限访问')
    router.replace('/403')
    return false
  }

  return true
}

export function initAccessControl(router: Router) {
  const loginUserStore = useLoginUserStore()
  const ensureLoginUser = (() => {
    let promised: Promise<void> | null = null
    return () => {
      if (!promised) {
        promised = loginUserStore.fetchLoginUser().then(() => undefined)
      }
      return promised
    }
  })()

  router.beforeEach(async (to, _from, next) => {
    await ensureLoginUser()
    const ok = checkPathPermission(router, to.path, loginUserStore.loginUser)
    if (!ok) {
      return
    }
    next()
  })
}