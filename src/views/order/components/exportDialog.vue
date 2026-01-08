<!--
 * @Descripttion: 导出弹窗
 * @Author: hehua
 * @Date: 2023-11-21 17:32:38
 * @LastEditors: hehua
 * @LastEditTime: 2024-08-09 11:05:07
-->
<template>
  <el-dialog title="选择导出字段" :visible.sync="dialogVisible" width="580px" custom-class="contentSettingDialog">
    <el-checkbox
      class="checkbox"
      v-for="item in columnRules"
      :disabled="item.prop === 'orderNo'"
      :key="item.label"
      v-if="item.prop != 'operation'"
      v-model="item.showHeader"
    >
      {{ item.label }}
    </el-checkbox>
    <span slot="footer" class="dialog-footer">
      <el-button size="small" @click="dialogVisible = false">取消</el-button>
      <el-button :loading="btnLoading" type="primary" size="small" @click="downLoadFile()">确认导出</el-button>
    </span>
  </el-dialog>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import ApiOrder from '@/apis/order.js'

export default {
  props: {
    tableRules: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  name: 'ExportDialog',
  components: {},
  data() {
    return {
      dialogVisible: false,
      exporturl: '',
      exporName: '',
      columnRules: [],
      listQuery: {},
      btnLoading: false
    }
  },
  methods: {
    async initColumns(arr) {
      const routeList = this.$route.path.split('/')
      this.key = routeList[routeList.length - 1] + '-columnRules'
      if (this.tableRules && this.tableRules.length) {
        this.columnRules = this.tableRules
        this.columnRules.forEach((v) => {
          if (v.disabeldSetHeader) {
            v.showHeader = true
          }
        })
      } else {
        const _rules = await ApiOrder.getTableHeader({ tableName: this.key })
        this.columnRules = JSON.parse(_rules)
        this.columnRules.pop()
      }
      this.dialogVisible = true
      this.exporturl = arr.url
      this.exporName = arr.name
      this.listQuery = arr.params
    },
    getShowHeaderStatus(item, parseRules) {
      let obj = parseRules.find((x) => {
        return x.prop == item.prop
      })
      if (obj) {
        return obj.showHeader
      }
      return false
    },
    async downLoadFile() {
      try {
        this.btnLoading = true
        const customFields = []
        this.columnRules.forEach((item) => {
          item.showHeader && item.prop != 'operation' && customFields.push({ prop: item.prop, field: item.label })
        })
        this.listQuery.customFields = customFields
        await downLoadFile(this.exporturl, this.exporName, 'POST', { ...this.listQuery })
        this.btnLoading = false
        this.dialogVisible = false
      } catch (error) {
        console.log(error)
      }
    }
  },
  created() {},
  mounted() {}
}
</script>
<style lang="scss" scoped>
/deep/ .el-checkbox {
  width: 105px;
  margin-bottom: 10px;
}
</style>
