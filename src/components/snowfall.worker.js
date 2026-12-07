import { createSnowfallRenderer } from './snowfallRenderer.js'

let renderer
self.onmessage = ({ data }) => {
  try {
    switch (data.type) {
      case 'init':
        renderer = createSnowfallRenderer(data.canvas, data.paneCanvas)
        self.postMessage({ type: 'ready' })
        break
      case 'size':
        renderer?.resize(data)
        break
      case 'running':
        renderer?.setRunning(data.value)
        break
      case 'visibility':
        renderer?.setVisibility(data)
        break
      case 'dispose':
        renderer?.dispose()
        self.close()
        break
    }
  } catch (error) {
    renderer?.dispose()
    self.postMessage({ type: 'error', message: error.message })
    self.close()
  }
}
