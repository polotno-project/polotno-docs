<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import 'polotno/ui.css';

const DRAFT = 'polotno-vue-draft';
const editor = ref(null);
const store = shallowRef(null);
const pageCount = ref(0);
const message = ref('Loading editor…');
let destroy;
let unsubscribe;

onMounted(async () => {
  const { createPolotnoApp } = await import('polotno');
  if (!editor.value) return;

  const app = createPolotnoApp({
    container: editor.value,
    key: import.meta.env.VITE_POLOTNO_KEY || 'nFA5H9elEytDyPyvKL7T',
    showCredit: true,
  });
  destroy = app.destroy;
  store.value = app.store;

  try {
    const saved = localStorage.getItem(DRAFT);
    if (saved) app.store.loadJSON(JSON.parse(saved));
    message.value = saved ? 'Draft restored' : '';
  } catch (error) {
    console.error(error);
    message.value = 'Could not open the local draft.';
  }

  pageCount.value = app.store.pages.length;
  unsubscribe = app.store.on('change', () => {
    pageCount.value = app.store.pages.length;
    message.value = '';
  });
});

function save() {
  try {
    localStorage.setItem(DRAFT, JSON.stringify(store.value.toJSON()));
    message.value = 'Saved in this browser';
  } catch (error) {
    console.error(error);
    message.value = 'Could not save in this browser.';
  }
}

onBeforeUnmount(() => {
  unsubscribe?.();
  destroy?.();
});
</script>

<template>
  <header>
    <strong>Vue</strong>
    <span role="status">{{ message }}</span>
    <template v-if="store">
      <span>{{ pageCount }} {{ pageCount === 1 ? 'page' : 'pages' }}</span>
      <button type="button" @click="store.addPage()">Add page</button>
      <button type="button" @click="save">Save draft</button>
    </template>
  </header>
  <div ref="editor" class="editor"></div>
</template>

<style>
body {
  margin: 0;
}

#app {
  display: flex;
  flex-direction: column;
  height: 100dvh;
}
</style>

<style scoped>
.editor {
  flex: 1;
  min-height: 0;
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  font: 14px system-ui, sans-serif;
  color: #475569;
  border-bottom: 1px solid #e2e8f0;
}

strong {
  color: #171717;
  margin-right: auto;
}

button {
  cursor: pointer;
  font: inherit;
  font-weight: 500;
  padding: 7px 12px;
  border: 0;
  border-radius: 7px;
  color: #171717;
  background: #f1f5f9;
}

button:last-of-type {
  color: white;
  background: #047857;
}

button:hover {
  filter: brightness(0.94);
}
</style>
