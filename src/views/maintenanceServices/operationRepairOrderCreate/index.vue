<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-06-06 11:22:51
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 09:51:41
-->
<template>
  <div>
    <backToLastPage ref="backToLastPage" title="新建工单" backUrl="/repairOrder/myOperationRepairOrder" />
    <div class="app-container main-page create-page">
      <!-- <div class="page-title">报修内容</div> -->
      <div class="createForm--container">
        <!-- <createForm ref="createForm" />

        <createForm style="margin-left: 100px" ref="createForm" /> -->
        <creat-order-form ref="createForm" />
        <!-- <creat-order-form /> -->
      </div>
      <div class="operation--container">
        <el-button @click="$router.push('/repairOrder/myOperationRepairOrder')">取消</el-button>
        <el-button type="primary" @click="tapSubmit">提交</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import createForm from './createForm.vue'
import backToLastPage from '@/components/backToLastPage/index'
import CreatOrderForm from './CreatOrderForm.vue'
export default {
  name: 'repairCreate',
  components: { createForm, backToLastPage, CreatOrderForm },
  data() {
    return {}
  },
  computed: {},
  mounted() {},
  methods: {
    tapSubmit() {
      // this.$refs.createForm.submitInstitutionForm()
      this.$refs.createForm.tapSubmit()
    }
  }
}
</script>
<style scoped lang="scss">
.page-title {
  margin-top: 20px;
}

.app-container,
.main-page,
.create-page {
  padding: 0 !important;
  margin: 20px;
}

.create-page {
  padding-bottom: 0;
}

.operation--container {
  display: inline-block;
  margin-left: 55%;
  margin-bottom: 20px;
}

.createForm--container {
  margin-top: 20px;
  padding-left: 20px;
  display: flex;
}
</style>
