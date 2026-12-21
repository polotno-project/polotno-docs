<script setup>
import { onMounted, ref } from 'vue';
import { createEditor } from '/editor.js';

const editor = ref(null);
onMounted(() => createEditor({ container: editor.value }));
</script>

<template>
  <div id="editor" ref="editor"></div>
</template>

<style scoped>
#editor {
  margin: 5%;
  width: 90%;
  height: 80vh;
  box-shadow: 0 0 10px 0 rgba(0, 0, 0, 0.1);
}
</style>
