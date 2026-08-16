import { createRouter, createWebHistory } from 'vue-router'
import BasicLayout from '../layouts/BasicLayout.vue'
import HomePage from '@/pages/HomePage.vue'
import UserManagePage from '@/pages/admin/UserManagePage.vue'
import PictureManagePage from '@/pages/admin/PictureManagePage.vue'
import PictureBatchUploadPage from '@/pages/admin/PictureBatchUploadPage.vue'
import UserRegisterPage from '@/pages/user/UserRegisterPage.vue'
import UserLoginPage from '@/pages/user/UserLoginPage.vue'
import UserProfilePage from '@/pages/user/UserProfilePage.vue'
import NoAuthPage from '@/pages/NoAuthPage.vue'
import PictureUploadPage from '@/pages/picture/PictureUploadPage.vue'
import PictureEditPage from '@/pages/picture/PictureEditPage.vue'
import PictureDetailPage from '@/pages/picture/PictureDetailPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: BasicLayout,
      children: [
        { path: '', name: '首页', component: HomePage },
        { path: 'admin/userManage', name: '用户管理', component: UserManagePage },
        { path: 'admin/pictureManage', name: '图片管理', component: PictureManagePage },
        { path: 'admin/pictureBatchUpload', name: '批量抓取图片', component: PictureBatchUploadPage },
        { path: 'user/profile', name: '个人主页', component: UserProfilePage },
        { path: 'picture/upload', name: '创建图片', component: PictureUploadPage },
        { path: 'picture/edit', name: '修改图片', component: PictureEditPage },
        { path: '/picture/detail', name: '图片详情', component: PictureDetailPage },
      ],
    },
    { path: '/user/login', name: '用户登录', component: UserLoginPage },
    { path: '/user/register', name: '用户注册', component: UserRegisterPage },
    { path: '/403', name: '无权限', component: NoAuthPage },
  ],
})

export default router