<template>
  <a-card title="数据配置">
    <a-form :model="form" layout="vertical">
      <a-form-item label="数据采集类型" required>
        <a-select v-model:value="form.dataType">
          <a-select-option value="temperature">温度</a-select-option>
          <a-select-option value="humidity">湿度</a-select-option>
          <a-select-option value="pressure">水压</a-select-option>
          <a-select-option value="smoke">烟感</a-select-option>
          <a-select-option value="custom">自定义</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="采集频率" required>
        <a-select v-model:value="form.frequency">
          <a-select-option value="realtime">实时</a-select-option>
          <a-select-option value="1min">每分钟</a-select-option>
          <a-select-option value="5min">每5分钟</a-select-option>
          <a-select-option value="15min">每15分钟</a-select-option>
          <a-select-option value="1hour">每小时</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="告警阈值">
        <a-input-number v-model:value="form.threshold" :min="0" :max="100" style="width:200px" />
        <span style="margin-left:8px">%</span>
      </a-form-item>
      <a-form-item label="数据源">
        <a-input v-model:value="form.dataSource" placeholder="如：传感器ID/API地址" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="handleSave">保存配置</a-button>
        <a-button style="margin-left:12px" @click="router.back()">返回</a-button>
      </a-form-item>
    </a-form>
    <a-divider />
    <a-alert type="success" show-icon message="数据配置已保存" v-if="saved" />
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
  dataType: 'temperature',
  frequency: '5min',
  threshold: 80,
  dataSource: '',
})

function handleSave() {
  localStorage.setItem(`scene_data_${sceneId}`, JSON.stringify(form.value))
  saved.value = true
  message.success('数据配置保存成功')
}
</script>