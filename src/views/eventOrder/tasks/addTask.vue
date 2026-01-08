<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-06-23 12:41:36
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-24 19:31:53
-->
<template>
  <div class="addInspectionTask">
    <backToLastPage ref="backToLastPage" title="新建巡检任务" />
    <div class="create-page">
      <div class="app-container main-page">
        <div class="page-title">新建巡检任务</div>
        <div class="createForm--container">
          <createForm ref="createForm" @onSuccess="tapCancel()" />
        </div>
        <div class="operation--container">
          <el-button @click="tapCancel()">取消</el-button>
          <el-button type="primary" @click="tapSubmit()">提交</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import createForm from './component/createFormTask.vue'
import backToLastPage from '@/components/backToLastPage/index'
export default {
  name: 'repairCreate',
  components: { createForm, backToLastPage },
  data() {
    return {
      backUrl: '/inspectionProjects'
    }
  },
  computed: {},
  mounted() { },
  methods: {
    tapSubmit() {
      this.$refs.createForm.create()
    },
    tapCancel() {
      this.$router.go(-1)
    },
  }
}
</script>
<style scoped lang="scss">
.addInspectionTask {

  .page-title {
    height: 50px;
    line-height: 30px;
    padding: 10px 20px;
    font-size: 15px;
    font-weight: bold;
    border-bottom: 1px solid #ddd;
  }

  .create-page {
    padding-bottom: 0;
    padding: 0 20px 20px;
    height: calc(100vh - 56px);
    overflow-y: auto;
  }

  .main-page {
    margin-top: 20px;
    padding-top: 0;
  }

  .operation--container {
    display: inline-block;
    margin-left: 180px;
    margin-bottom: 20px;
  }
}
</style>
