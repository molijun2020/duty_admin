<template>
  <a-card title="标识标记">
    <a-form :model="form" layout="vertical">
      <a-form-item label="场景标识名称" required>
        <a-input v-model:value="form.markName" />
      </a-form-item>
      <a-form-item label="标识类型" required>
        <a-select v-model:value="form.markType">
          <a-select-option value="qr">二维码</a-select-option>
          <a-select-option value="nfc">NFC标签</a-select-option>
          <a-select-option value="ble">蓝牙信标</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="安装位置">
        <a-input v-model:value="form.location" placeholder="如：入口右侧墙壁" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="handleSave">保存配置</a-button>
        <a-button style="margin-left:12px" @click="router.back()">返回</a-button>
      </a-form-item>
    </a-form>
    <a-divider />
    <a-alert type="success" show-icon message="当前场景标识已配置" v-if="saved" />
  </a-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

const route = useRoute()
const router = useRouter()
const sceneId = route.params.id as string
const saved = ref(false)
const form = ref({
  markName: '',
  markType: 'qr',
  location: '',
})

function handleSave() {
  if (!form.value.markName) { message.warning('请输入标识名称'); return }
  // In a real app this would save to the scene data
  localStorage.setItem(`scene_mark_${sceneId}`, JSON.stringify(form.value))
  saved.value = true
  message.success('标识配置保存成功')
}
</script>