import type { Router } from 'vue-router'
import { message } from 'ant-design-vue'
import { useLoginUserStore } from '@/stores/loginUser'

/**
 * 免登录白名单：路径命中则不校验登录态，直接放行。
 * 前缀匹配，例如 /user/login 整体及其子路径都放行。
 */
const WHITE_LIST = ['/user/login', '/user/register', '/']

/**
 * 校验单个路径是否命中白名单。
 */
const isInWhiteList = (path: string): boolean =>
  WHITE_LIST.some((white) => path === white || path.startsWith(white + '/'))

/**
 * 检查用户是否有权访问目标路径。
 * - 未登录：仅允许访问白名单路径，其余重定向到登录页。
 * - 角色路径不匹配：弹提示并重定向到 403 页面。
 *
 * @returns true 表示放行，false 表示已执行重定向，调用方应中断导航
 */
function checkPathPermission(
  router: Router,
  path: string,
  loginUser: API.LoginUserVO,
): boolean {
  const isLoggedIn = !!loginUser.id

  // 1) 免登录路径：与登录态无关，一律放行
  if (isInWhiteList(path)) {
    return true
  }

  // 2) 非白名单路径必须登录
  if (!isLoggedIn) {
    message.warning('请先登录')
    router.replace({ path: '/user/login', query: { redirect: path } })
    return false
  }

  // 3) 管理员专属路径：仅 admin 角色可访问
  if (path.startsWith('/admin') && loginUser.userRole !== 'admin') {
    message.error('无权限访问')
    router.replace('/403')
    return false
  }

  return true
}

/**
 * 注册全局路由守卫。
 * 在应用启动时调用一次：initAccessControl(router)。
 *
 * 守卫逻辑：
 * 1) 每次导航前先确保用户已拉取过登录态（启动阶段调用一次即可，之后 store 保持最新）。
 * 2) 调用 checkPathPermission 决策是否放行。
 */
export function initAccessControl(router: Router) {
  // 启动阶段拉取一次登录态；后续依靠登录/登出的 action 同步 store，不再重复请求。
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
      // 重定向已由 checkPathPermission 执行，导航必须显式中断
      return
    }
    next()
  })
}
