<template>
  <div class="process-upload-component">
    <elf-table
      class="elf-table"
      :column-rules="processRules"
      :data="processList"
      align="left"
      bold-head
      table-size="small"
    >
      <template slot-scope="scope" slot="status">
        <span :class="{ blue: uploadFiles[scope.index].uploaded }">
          {{
          uploadFiles[scope.index].uploaded ? '已上传' : '待上传'
          }}
        </span>
      </template>
      <template slot-scope="scope" slot="operation">
        <template v-if="!uploadFiles[scope.index].uploaded">
          <el-button type="text" @click="tapUpload(scope.index)">上传</el-button>
        </template>
        <template v-else>
          <el-button type="text" @click="tapDelete(scope.index)">删除</el-button>
        </template>
      </template>
    </elf-table>
    <el-dialog
      :visible.sync="uploadDialog.show"
      :title="uploadDialog.title"
      append-to-body
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <div class="upload-dialog-box" v-if="uploadDialog.show">
        <el-form label-width="100px" size="small">
          <p class="limit-line">文件数量限制: {{ uploadDialog.info.limit }}</p>
          <el-form-item label="选择图片" v-if="uploadDialog.info.type === 'image'">
            <img-upload
              :file-list.sync="uploadDialog.info.files"
              :limit="uploadDialog.info.limit"
              :accept="uploadDialog.info.accept"
            />
          </el-form-item>
          <el-form-item label="选择文件" v-else>
            <file-upload
              :file-list.sync="uploadDialog.info.files"
              :limit="uploadDialog.info.limit"
              :accept="uploadDialog.info.accept"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="tapSubmitFile">提交上传</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ElfTable from '../elfTable/index'
import FileUpload from '../fileUpload/indx'
import ImgUpload from '../imgUpload/index'

const processRules = [
  { label: '资料名称', prop: 'name' },
  { label: '文件类型', prop: 'type' },
  { label: '支持文件后缀', prop: 'ext' },
  { label: '最大上传数', prop: 'maxAmount' },
  { label: '状态', prop: 'status', slot: true },
  { label: '操作', prop: 'operation', slot: true }
]
export default {
  name: 'processUpload',
  components: { ImgUpload, FileUpload, ElfTable },
  data() {
    return {
      uploadFiles: [],
      uploadDialog: {
        show: false,
        info: {},
        title: '',
        index: 0
      },
      processRules
    }
  },
  props: {
    processList: {
      type: Array,
      default: () => []
    }
  },
  watch: {
    processList(list) {
      this.uploadFiles = list.map((item) => ({
        files: [],
        uploaded: false,
        name: item.name,
        limit: item.maxAmount,
        accept: item.ext,
        id: item.id,
        type: item.type
      }))
      this.$emit('onSubmitAttach', { attachList: [], finish: !list.length })
    }
  },
  methods: {
    tapUpload(index) {
      //点击上传
      this.$log('点击了上传', index, this.uploadFiles[index])
      this.uploadDialog.info = this.uploadFiles[index]
      this.uploadDialog.show = true
      this.uploadDialog.title = this.uploadFiles[index].name
      this.uploadDialog.index = index
    },
    tapDelete(index) {
      //删除
      this.uploadFiles.splice(index, 1, { ...this.uploadFiles[index], files: [], uploaded: false })
    },
    tapSubmitFile() {
      if (this.uploadDialog.info.files && this.uploadDialog.info.files.length) {
        this.uploadFiles[this.uploadDialog.index].uploaded = true
        const attachList = []
        let finish = true
        this.uploadFiles.forEach((item) => {
          let id = item.id
          if (item.files && item.files.length) {
            item.files.forEach((file) => {
              attachList.push({ processId: id, attachUrl: file.url })
            })
          } else {
            finish = false
          }
        })
        this.$emit('onSubmitAttach', { attachList, finish })
        this.uploadDialog.show = false
      } else {
        this.$message.error('请上传文件')
      }
    }
  }
}
</script>

<style scoped lang="scss">
.process-upload-component {
  .elf-table {
    padding: 0;
  }
  .limit-line {
    padding: 0 30px;
    font-size: 16px;
    font-weight: bold;
  }
}
</style>
