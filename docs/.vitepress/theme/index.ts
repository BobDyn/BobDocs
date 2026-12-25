/// <reference types="vitepress/client" />
import DefaultTheme from "vitepress/theme";
import "./style.css";
import BangBangPlot from "./components/BangBangPlot.vue";
import PdfEmbed from "./components/PdfEmbed.vue";
import TechnicalFigure from "./components/TechnicalFigure.vue";
import PIDPlot from "./components/PIDPlot.vue";

export default {
    extends: DefaultTheme,
    enhanceApp({ app }: { app: import("vue").App }) {
        app.component("BangBangPlot", BangBangPlot);
        app.component("PdfEmbed", PdfEmbed);
        app.component("TechnicalFigure", TechnicalFigure);
        app.component("PIDPlot", PIDPlot);
    },
};
