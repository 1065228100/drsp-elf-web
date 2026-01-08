<!--
 * @Descripttion: 文件下载弹窗
 * @Author: hehua
 * @Date: 2024-07-19 10:24:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-19 10:24:58
-->
<template>
  <el-dialog title="文件下载" :visible.sync="show" width="800px" custom-class="contentSettingDialog"
    :close-on-click-modal="false" :before-close="() => beforeClose()">
    <PageTitle :title="'文件列表'">
      <el-button :disabled="!selectionList.length" type="primary" @click="allTapDownload()">批量下载</el-button>
    </PageTitle>
    <elf-table ref="elfTable" :column-rules="downLoadTableRules" bold-head :data="attachmentFiles || []" align="left"
      selection @selection-change="selectionChange" :selectable="selectable">
      <template slot="operation" slot-scope="scope">
        <el-button type="text" size="small" @click="tapDownload(scope.row)">下载</el-button>
      </template>
    </elf-table>
  </el-dialog>
</template>

<script>
import PageTitle from "@/components/pageTitle"
import ElfTable from '@/components/elfTable/index'
import { downLoadTableRules, } from '@/views/inspectionOrder/inspectionProjects/formdes.js'

export default {
  name: 'FileTableDialog',
  props: ["attachmentFiles"],
  components: { PageTitle, ElfTable },
  data() {
    return {
      show: false,
      downLoadTableRules,
      selectionList: []
    }
  },
  methods: {
    selectable(row, index) {
      return true
    },
    selectionChange(e) {
      this.selectionList = e
    },
    allTapDownload() {
      for (let i in this.selectionList) {
        setTimeout(() => {
          this.tapDownload(this.selectionList[i]);
        }, i * 500);
      }
    },
    tapDownload(file) {
      // 因文件url和域名不是同源，导致无法修改名字，模拟原生下载，使能够改变文件名字
      const xhr = new XMLHttpRequest()
      xhr.open('GET', file.uri, true)
      xhr.responseType = 'blob'
      xhr.onload = () => {
        const url = window.URL.createObjectURL(xhr.response)
        const a = document.createElement('a')
        a.href = url
        a.download = file.fileName
        a.click()
        a.remove()
      }
      xhr.send()
    },
    beforeClose() {
      this.selectionList.forEach(item => {
        this.$refs.elfTable.toggleRowSelection(item, false)
      })
      this.show = false
    },

  },

}
</script>
<style lang='scss' scoped>
.fileTableDialog {}
</style>