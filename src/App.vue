<script setup lang="ts">
import AppHeader from '@/components/layout/AppHeader.vue'
import MobileBottomNav from '@/components/layout/MobileBottomNav.vue'
import AudioPlayerBar from '@/components/layout/AudioPlayerBar.vue'
</script>

<template>
  <div class="app-layout">
    <AppHeader />
    <main class="app-main">
      <router-view />
    </main>
    <MobileBottomNav />
    <AudioPlayerBar />
  </div>
</template>
