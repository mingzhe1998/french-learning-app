// ============================================================
// 路由配置 — Vue Router
// ============================================================
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { title: '首页' },
    },
    {
      path: '/level/:levelId',
      name: 'level',
      component: () => import('@/views/LevelView.vue'),
      meta: { title: '级别' },
      children: [
        {
          path: '',
          name: 'unit-list',
          component: () => import('@/views/UnitListView.vue'),
        },
        {
          path: 'unit/:unitId',
          name: 'unit',
          component: () => import('@/views/UnitView.vue'),
          meta: { title: '单元' },
          children: [
            {
              path: '',
              name: 'unit-dashboard',
              component: () => import('@/views/UnitDashboard.vue'),
            },
            {
              path: 'vocab',
              name: 'unit-vocab',
              component: () => import('@/views/VocabularyView.vue'),
              meta: { title: '词汇' },
            },
            {
              path: 'flashcards',
              name: 'flashcards',
              component: () => import('@/views/FlashcardView.vue'),
              meta: { title: '闪卡' },
            },
            {
              path: 'grammar/:grammarId',
              name: 'grammar',
              component: () => import('@/views/GrammarDetailView.vue'),
              meta: { title: '语法' },
            },
            {
              path: 'activity/:activityType/:activityId',
              name: 'activity',
              component: () => import('@/views/ActivityView.vue'),
              meta: { title: '活动' },
            },
          ],
        },
      ],
    },
    {
      path: '/library',
      name: 'library',
      component: () => import('@/views/LibraryView.vue'),
      meta: { title: '素材库' },
    },
    {
      path: '/library/article/:id',
      name: 'article-study',
      component: () => import('@/views/ArticleStudyView.vue'),
      meta: { title: '文章学习' },
    },
    {
      path: '/library/media/:id',
      name: 'media-study',
      component: () => import('@/views/MediaStudyView.vue'),
      meta: { title: '媒体学习' },
    },
    {
      path: '/review',
      name: 'review',
      component: () => import('@/views/ReviewView.vue'),
      meta: { title: '复习' },
    },
    {
      path: '/progress',
      name: 'progress',
      component: () => import('@/views/ProgressView.vue'),
      meta: { title: '统计' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
      meta: { title: '设置' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

// Update document title
router.afterEach((to) => {
  const title = to.meta.title as string
  document.title = title ? `${title} — FLE 法语学习` : 'FLE 法语学习'
})

export default router
