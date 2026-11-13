<script setup>
import { site } from './site.js';

defineProps({ page: { type: String, default: 'home' } });

const storeReady = /^https:\/\/apps\.apple\.com\/app\/id\d+$/.test(site.store);
const badgeHref = storeReady ? site.store : '#store-note';

const hotspotStyle = (badge) => ({
  left: `${(badge.x / site.width) * 100}%`,
  top: `${(badge.y / site.height) * 100}%`,
  width: `${(badge.width / site.width) * 100}%`,
  height: `max(${(badge.height / site.height) * 100}%, 44px)`,
});

const badgeLabel = (index) => {
  const prefix = site.badges.length > 1 ? `${index === 0 ? 'Upper' : 'Lower'} download badge. ` : '';
  if (storeReady) return `${prefix}View ${site.name} on the App Store.`;
  return `${prefix}The App Store link is not published yet.`;
};
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header v-if="page !== 'home'" class="site-header shell">
    <a class="brand" href="/">{{ site.name }}</a>
    <nav>
      <a href="/privacy/" :aria-current="page === 'privacy' ? 'page' : undefined">Privacy Policy</a>
      <a href="/termsOfService.html" :aria-current="page === 'terms' ? 'page' : undefined">Terms of Service</a>
    </nav>
  </header>
  <main v-if="page === 'home'" id="main">
    <h1 class="sr-only">{{ site.name }}</h1>
    <p class="sr-only">{{ site.description }}</p>
    <div class="image-page">
      <img
        :src="site.image"
        :alt="site.alt"
        :width="site.width"
        :height="site.height"
        fetchpriority="high"
        decoding="async"
      >
      <a
        v-for="(badge, index) in site.badges"
        :key="index"
        class="store-hotspot"
        :style="hotspotStyle(badge)"
        :href="badgeHref"
        :aria-label="badgeLabel(index)"
      >
        <span class="sr-only">{{ badgeLabel(index) }}</span>
      </a>
    </div>
  </main>
  <main v-else id="main" class="not-found shell">
    <p class="eyebrow">404</p>
    <h1>This page is not on the {{ site.name }} site</h1>
    <p>The address does not match the homepage, the privacy policy, or the terms of service.</p>
    <a class="text-link" href="/">Back to the {{ site.name }} homepage</a>
  </main>
  <footer class="site-footer shell">
    <span>©2026 {{ site.holder }}</span>
    <a :href="`mailto:${site.email}`">{{ site.email }}</a>
    <a href="/privacy/">Privacy Policy</a>
    <a href="/termsOfService.html">Terms of Service</a>
    <p v-if="page === 'home' && !storeReady" id="store-note">The App Store link will be added before launch. The download badges on this page jump here until then.</p>
  </footer>
</template>
