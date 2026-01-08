<template>
  <div class="elf-media-viewer">
    <template v-for="(item, index) in currentImages">
      <div class="image-container" :key="index" @click="() => tapShowSource(index)">
        <el-image class="van-image" :src="item.url" fit="cover" />
        <div class="player-box" v-if="item.isVideo"><img alt class="box-image" :src="PlayerIcon" /></div>
      </div>
    </template>
    <media-previewer v-if="showPreView" :url-list="currentSource" @onClose="showPreView = false"
      :initial-index="initialIndex" />
  </div>
</template>

<script>
import PlayerIcon from '@/assets/imgs/player_icon.png'
import MediaPreviewer from "@/components/mediaViewer/mediaPreviewer"
const imageReg = /\.(PNG|JPG|png|jpe?g|gif|svg)(\?.*)?$/


export default {
  name: "mediaViewer",
  components: { MediaPreviewer },
  props: {
    urlList: { type: Array, default: () => [] }
  },
  data() {
    return {
      PlayerIcon,
      initialIndex: 0,
      showPreView: false
    }
  },
  computed: {
    currentSource() {
      return this.urlList.map(item => {
        const url = typeof item === 'string' ? item : item.src || item.url
        // const isVideo = !imageReg.test(url)
        // const source = isVideo ? `${url}?x-oss-process=video/snapshot,t_10000,m_fast,w_800` : url
        return url
      })
    },
    currentImages() {
      return this.urlList.map(item => {
        const url = typeof item === 'string' ? item : item.src || item.url
        const isVideo = !imageReg.test(url)
        const source = isVideo ? `${url}?x-oss-process=video/snapshot,t_10000,m_fast,w_800` : url
        return { url: source, isVideo, video: url }
      })
    }
  },
  methods: {
    tapShowSource(index) {
      this.initialIndex = index
      this.showPreView = true
    }
  }
}
</script>

<style scoped lang="scss">
.elf-media-viewer {
  grid-column-gap: 15px;
  grid-gap: 15px;

  // grid-template-columns: repeat(5, 160px);
  .image-container {
    position: relative;
    width: 80px;
    height: 60px;
    cursor: pointer;
    display: inline-block;
    margin-right: 12px;

    .van-image {
      width: 100%;
      height: 100%;
    }

    .player-box {
      position: absolute;
      left: 60px;
      top: 40px;
      width: 40px;
      height: 40px;

      .box-image {
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
