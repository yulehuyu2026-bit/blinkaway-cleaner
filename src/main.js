import { createSSRApp } from 'vue';
import App from './App.vue';
import './styles.css';

createSSRApp(App, { page: document.documentElement.dataset.page }).mount('#app');
