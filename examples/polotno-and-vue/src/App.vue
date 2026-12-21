<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createPolotnoApp } from 'polotno';
import 'polotno/ui.css';

const editor = ref(null);
let destroy;

onMounted(() => {
  const app = createPolotnoApp({
    container: editor.value,
    key: import.meta.env.VITE_POLOTNO_KEY || 'nFA5H9elEytDyPyvKL7T',
    showCredit: true,
  });
  destroy = app.destroy;
});

onBeforeUnmount(() => destroy?.());
</script>

<template>
  <div id="polotno" ref="editor"></div>
</template>

<style global>
#polotno {
  width: 100vw;
  height: 100vh;
}
body {
  padding: 0;
  margin: 0;
}
</style>
