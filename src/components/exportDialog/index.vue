<!--
 * @Descripttion: 导出弹窗
 * @Author: hehua
 * @Date: 2023-11-21 17:32:38
 * @LastEditors: hehua
 * @LastEditTime: 2023-11-24 17:19:54
-->
<template>
  <div>
    <el-dialog title="选择导出字段" :visible.sync="dialogVisible" width="580px" custom-class="exportDialog">
      <el-checkbox class="checkbox" v-for="item in columnRules" :disabled="item.prop === 'orderNo'" :key="item.label"
        v-if="item.prop != 'operations'" v-model="item.showHeader">
        {{ item.label }}
      </el-checkbox>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="dialogVisible = false">取消</el-button>
        <el-button :loading="btnLoading" type="primary" size="small" @click="downLoadFile()">确认导出</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import ApiOrder from "@/apis/order.js"
export default {
  name: 'ExportDialog',
  components: {},
  data() {
    return {
      dialogVisible: false,
      exporturl: '',
      exporName: '',
      columnRules: [],
      listQuery: {},
      btnLoading: false,
    }
  },
  methods: {
    async initColumns(arr) {
      const routeList = this.$route.path.split('/')
      this.key = routeList[routeList.length - 1] + '-columnRules'
      const _rules = await ApiOrder.getTableHeader({ tableName: this.key })
      this.columnRules = JSON.parse(_rules)
      this.columnRules.pop()
      this.dialogVisible = true
      this.exporturl = arr.url
      this.exporName = arr.name
      this.listQuery = arr.params
    },
    async downLoadFile() {
      this.btnLoading = true
      const customFields = []
      this.columnRules.forEach(item => {
        item.showHeader && item.prop != 'operations' && customFields.push(item.prop)
      })
      this.listQuery.fieldNames = customFields
      await downLoadFile(
        this.exporturl,
        this.exporName,
        'POST',
        { ...this.listQuery }
      )
      this.btnLoading = false
      this.dialogVisible = false

    }
  },
  created() {

  },
  mounted() {

  }
}
</script>
<style lang='scss' scoped>
/deep/ .exportDialog {
  border-radius: 5px;

  .el-dialog__header {
    padding: 10px;
    border-bottom: 1px solid #eeeeee;

    .el-dialog__title {
      color: #292929;
      font-size: 16px;
      font-weight: 600;
      height: 22px;
      letter-spacing: 0;
      line-height: 22px;
    }

    .el-dialog__headerbtn {
      top: 13px;
    }
  }

  .el-dialog__body {
    padding: 20px 20px 0;
  }
}

/deep/ .el-checkbox {
  width: 105px;
  margin-bottom: 10px;
}
</style>