<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-06-17 18:48:53
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-02 14:37:42
-->
<template>
  <div class="addInspectionProject">
    <backToLastPage ref="backToLastPage" :lastPageUrl="backUrl" title="新建巡检项目" />
    <div class="create-page">
      <div class="app-container main-page">
        <div class="page-title">巡检项目</div>
        <div class="createForm--container">
          <createForm ref="createForm" @uploadHandle="uploadHandle" @onSuccess="tapCancel()"  />
        </div>
        <div class="operation--container">
          <el-button @click="tapCancel()">取消</el-button>
          <el-button :loading="isUpload" type="primary" @click="tapSubmit()">提交</el-button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import createForm from './component/createForm.vue'
import backToLastPage from '@/components/backToLastPage/index'
export default {
  name: 'repairCreate',
  components: { createForm, backToLastPage },
  data() {
    return {
      isUpload:false,
      backUrl: '/inspectionProjects'
    }
  },
  computed: {},
  mounted() { },
  methods: {
    uploadHandle(isUpload){
      this.isUpload = isUpload
    },
    tapSubmit() {
      this.$refs.createForm.create()
    },
    tapCancel() {
      this.$refs.createForm.onCancel()
      this.$router.replace('/inspectionProjects')
    }
  }
}
</script>
<style scoped lang="scss">
.addInspectionProject {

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

  // .app-container,
  // .main-page,
  // .create-page {
  //   padding: 0 !important;
  //   margin: 20px;
  // }



  .operation--container {
    display: inline-block;
    margin-left: 180px;
    margin-bottom: 20px;
  }

  // .createForm--container {
  //   margin-top: 20px;
  //   padding-left: 20px;
  // }
}
</style>
