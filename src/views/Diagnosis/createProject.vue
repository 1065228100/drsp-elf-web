<template>
  <div class="addDiagnosisProject">
    <backToLastPage ref="backToLastPage" :lastPageUrl="backUrl" title="新建资产排查项目" />
    <div class="create-page">
      <div class="app-container main-page">
        <div class="page-title">排查项目</div>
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
import createForm from './components/createForm.vue'
import backToLastPage from '@/components/backToLastPage/index'
export default {
  name: 'createProject',
  components: { createForm, backToLastPage },
  data() {
    return {
      backUrl: '/diagnosisPlan'
    }
  },
  computed: {},
  mounted() {},
  methods: {
    tapSubmit() {
      this.$refs.createForm.create()
    },
    tapCancel() {
      this.$refs.createForm.onCancel()
      this.$router.replace('/diagnosisPlan')
    }
  }
}
</script>
<style scoped lang="scss">
.addDiagnosisProject {
  display: flex;
  flex-direction: column;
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
