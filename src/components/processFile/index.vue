<template>
  <div class="process-file-component">
    <elf-table
      :column-rules="processRules"
      :data="processList"
      align="left"
      bold-head
      table-size="small"
    >
      <template slot-scope="scope" slot="operation">
        <template>
          <el-button type="text" @click="tapLook(scope.row)">查看</el-button>
        </template>
      </template>
    </elf-table>
    <el-dialog
      :visible.sync="fileListDialog.show"
      :title="fileListDialog.title"
      append-to-body
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <div class="file-list-content" v-if="fileListDialog.show">
        <elf-table :data="fileListDialog.info" :column-rules="fileListRule" class="table-content">
          <template slot="url" slot-scope="scope">
            <a
              class="blue is-underline"
              :href="encodeURI(scope.cell)"
              target="_blank"
              :download="false"
              rel="nofollow"
            >{{ scope.cell }}</a>
          </template>
          <template slot="preview" slot-scope="scope">
            <media-viewer v-if="isPicture(scope.row.url)" :url-list="[scope.row.url]"/>
            <span v-else>点击链接预览</span>
          </template>
          <template slot="operation" slot-scope="scope">
            <el-button type="text" @click="tapDownload(scope.row.url)">下载</el-button>
          </template>
        </elf-table>
        <div class="close-line">
          <el-button size="small" @click="fileListDialog.show = false">关闭</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ElfTable from '../elfTable/index'
import Utils from '@/utils'
import MediaViewer from '@/components/mediaViewer'
const processRules = [
  { label: '资料名称', prop: 'name' },
  { label: '文件类型', prop: 'type' },
  { label: '文件后缀', prop: 'ext' },
  { label: '已上传文件数', prop: 'attachList', render: (val) => (val && val.length) || 0 },
  { label: '操作', prop: 'operation', slot: true }
]
const fileListRule = [
  { label: '文件名称', prop: 'name', render: (val) => val || '-' },
  { label: '文件路径', width: '200px', prop: 'url', slot: true },
  { label: '上传时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '预览', prop: 'preview', slot: true },
  { label: '操作', prop: 'operation', slot: true }
]
export default {
  name: 'processFile',
  components: { MediaViewer, ElfTable },
  data() {
    return {
      fileListRule,
      processRules,
      fileListDialog: {
        show: false,
        info: {},
        title: ''
      }
    }
  },
  props: {
    processList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    isPicture: Utils.isPicture,
    tapLook(row) {
      this.$log('查看文件: ', row.attachList)
      if (row.attachList && row.attachList.length) {
        this.fileListDialog.show = true
        this.fileListDialog.title = row.name
        this.fileListDialog.info = row.attachList
      } else {
        this.$message.info('文件缺失')
      }
    },
    tapDownload(url) {
      //点击下载
      this.$log('点击下载:', url)
      window.open(url)
    }
  }
}
</script>

<style scoped>
.process-file-component {
}
.file-list-content {
  .table-content {
    padding: 0 10px;
  }
}
.close-line {
  padding: 15px 10px 0;
}
</style>
