<template>
  <div class="rating">
    <img
      v-for="index in 5"
      :key="index"
      :src="require(`@/assets/imgs/order/${index <= rating?'fillStar':'emptyStar'}.png`)"
      :class="{ 'filled': index <= rating, 'empty': index > rating }"
    >
  </div>
</template>

<script>
export default {
  props: ['rating'],
  data() {
    return {}
  },
  methods: {
    rate(rating) {
      this.rating = rating
    }
  }
}
</script>

<style scoped lang="scss">
.rating {
  display: inline-block;
  img {
    width: 16px;
    height: 16px;
    margin-right: 14px;
  }
}
</style>