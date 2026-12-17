<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps({ shares: { type:Array, required:true } })
const host = ref()
let dispose

onMounted(() => {
  const element = host.value
  let renderer
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { alpha:true, antialias:true })
    if (!context) return
    renderer = new THREE.WebGLRenderer({ canvas, context })
  } catch {
    return
  }
  element.append(renderer.domElement)
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38,1,.1,30)
  camera.position.set(0,3.3,6.2)
  camera.lookAt(0,0,0)
  const group = new THREE.Group()
  scene.add(group,new THREE.HemisphereLight(0xffffff,0x6465af,2))
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.37,0),new THREE.MeshPhongMaterial({ color:0x9a8ef0, flatShading:true }))
  group.add(core)
  const particle = new THREE.SphereGeometry(.055,12,8)
  const lanes = Array.from({length:4},(_,index) => {
    const radius = .68+index*.3
    const geometry = new THREE.TorusGeometry(radius,.011,6,80)
    const material = new THREE.MeshBasicMaterial({ transparent:true, opacity:.5 })
    const orbit = new THREE.Mesh(geometry,material)
    orbit.rotation.x = Math.PI/2
    group.add(orbit)
    const dots = Array.from({length:12},() => {
      const dot = new THREE.Mesh(particle,material.clone())
      dot.material.opacity = 1
      group.add(dot)
      return dot
    })
    return { radius, orbit, dots }
  })
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let phase = 0

  function render(time) {
    const seconds = time/1000
    core.rotation.set(seconds*.7,seconds*.95,0)
    core.position.y = Math.sin(seconds*2)*.09
    group.rotation.z = Math.sin(seconds*.65)*.13
    lanes.forEach(({radius,dots},index) => {
      const count = Math.min(dots.length,props.shares[index]?.count ?? 0)
      dots.forEach((dot,position) => {
        dot.visible = position < count
        if (!dot.visible) return
        const angle = seconds*(1.2-index*.18)*(index%2 ? -1 : 1)+position/count*2*Math.PI+index
        dot.position.set(radius*Math.cos(angle),.03,radius*Math.sin(angle))
        dot.scale.setScalar(1+.28*Math.sin(seconds*4+position))
      })
    })
    renderer.render(scene,camera)
  }

  function refresh() {
    const styles = getComputedStyle(element)
    lanes.forEach(({orbit,dots},index) => {
      orbit.material.color.set(styles.getPropertyValue('--data-'+index).trim())
      dots.forEach(dot => dot.material.color.copy(orbit.material.color))
    })
    render(phase)
  }
  const resize = new ResizeObserver(() => {
    const {clientWidth:width,clientHeight:height} = element
    if (!width || !height) return
    camera.aspect = width/height
    camera.updateProjectionMatrix()
    renderer.setSize(width,height)
    refresh()
  })
  function sync() {
    renderer.setAnimationLoop(visible && !motion.matches ? time => {
      phase = time
      render(time)
    } : null)
    if (motion.matches) render(0)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  const theme = new MutationObserver(refresh)
  theme.observe(element.closest('.layout'),{attributes:true,attributeFilter:['class']})
  resize.observe(element)
  observer.observe(element)
  const stop = watch(() => props.shares,refresh)
  motion.addEventListener('change',sync)
  dispose = () => {
    renderer.setAnimationLoop(null)
    resize.disconnect()
    observer.disconnect()
    theme.disconnect()
    stop()
    motion.removeEventListener('change',sync)
    core.geometry.dispose()
    core.material.dispose()
    particle.dispose()
    lanes.forEach(({orbit,dots}) => {
      orbit.geometry.dispose()
      orbit.material.dispose()
      dots.forEach(dot => dot.material.dispose())
    })
    renderer.dispose()
  }
})
onUnmounted(() => dispose?.())
</script>

<template><div ref="host" class="supplier-sculpture" aria-hidden="true"></div></template>

<style scoped>
.supplier-sculpture :deep(canvas) { display: block; }
</style>
