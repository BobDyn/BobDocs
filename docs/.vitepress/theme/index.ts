/// <reference types="vitepress/client" />
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import './style.css'
import HelpHighlight from './components/HelpHighlight.vue'
import WorkflowMap from './components/WorkflowMap.vue'
import DocumentLabel from './components/DocumentLabel.vue'
import TechnicalFigure from './components/TechnicalFigure.vue'

export default {
    extends: DefaultTheme,
    Layout() {
        return h(DefaultTheme.Layout, null, {
            'doc-before': () => h(DocumentLabel),
            'layout-bottom': () => [h(HelpHighlight)],
        })
    },
    enhanceApp({app}: { app: import('vue').App }) {
        app.component('WorkflowMap', WorkflowMap)
        app.component('TechnicalFigure', TechnicalFigure)
    },
}
