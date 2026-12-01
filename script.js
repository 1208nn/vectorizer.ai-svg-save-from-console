(function () {
    // 按字段判断曲线类型，不依赖压缩后的类名（类名会随 vectorizer.ai 每次发布变化）
    function curveToPath(curve) {
        const f = (n) => Number(n).toFixed(3);
        const end = `${f(curve.endX)} ${f(curve.endY)}`;
        const has = (...keys) => keys.every((k) => typeof curve[k] === 'number' && isFinite(curve[k]));

        // 椭圆弧
        if (has('radiusX', 'radiusY')) {
            const rotationDeg = typeof curve.rotationRad === 'number'
                ? curve.rotationRad * 180 / Math.PI : 0;
            return `A ${f(curve.radiusX)} ${f(curve.radiusY)} ${f(rotationDeg)} ${curve.isLargeArc ? 1 : 0} ${curve.isClockwise ? 1 : 0} ${end}`;
        }
        // 圆弧
        if (has('radius')) {
            return `A ${f(curve.radius)} ${f(curve.radius)} 0 ${curve.isLargeArc ? 1 : 0} ${curve.isClockwise ? 1 : 0} ${end}`;
        }
        // 三次贝塞尔
        if (has('controlStartX', 'controlStartY', 'controlEndX', 'controlEndY')) {
            return `C ${f(curve.controlStartX)} ${f(curve.controlStartY)} ${f(curve.controlEndX)} ${f(curve.controlEndY)} ${end}`;
        }
        // 二次贝塞尔
        if (has('controlX', 'controlY')) {
            return `Q ${f(curve.controlX)} ${f(curve.controlY)} ${end}`;
        }
        // 直线（含零长度的退化段）
        return `L ${end}`;
    }

    function exportToSvg(model) {
        console.log("Starting SVG export...");
        const inspectedTypes = new Set();
        const vectorImage = model.result || model.nextResult;
        if (!model || !vectorImage) {
            console.error(`Model object (temp1) or its data (result/nextResult) not found.
Set a breakpoint in the console on the line this.result.commit(), in the block below:
            case 9:
                this.result = this.nextResult,
                this.result.commit(),
                this.state = 6,
                this.close();
                break;
in the Main.min_........js file`);
            return null;
        }
        const { imageWidth, imageHeight, vectorShapes, vectorLoops, userPalette } = vectorImage;

        if (!vectorShapes || !vectorLoops || !userPalette) {
            console.error("Key arrays (vectorShapes, vectorLoops, userPalette) not found in the model.");
            return null;
        }

        console.log(`Image dimensions: ${imageWidth}x${imageHeight}`);
        console.log(`Found shapes: ${vectorShapes.length}, loops: ${vectorLoops.length}`);

        const svgParts = [];
        svgParts.push(`<svg width="${imageWidth}" height="${imageHeight}" viewBox="0 0 ${imageWidth} ${imageHeight}" xmlns="http://www.w3.org/2000/svg">`);
        svgParts.push(`<rect width="100%" height="100%" fill="white"/>`);

        for (const shape of vectorShapes) {
            const colorObject = userPalette.getMutRgba(shape.paletteIndex);
            if (colorObject.a === 0) {
                continue;
            }
            const colorCss = colorObject.toCssAuto();
            const loopsForThisShape = vectorLoops.filter(loop => loop.vectorShapeIndex === shape.index);

            if (loopsForThisShape.length === 0) {
                continue;
            }

            const pathDataForShape = [];

            for (const loop of loopsForThisShape) {
                if (!loop.curveLoop || !loop.curveLoop.curves || loop.curveLoop.curves.length === 0) {
                    continue;
                }

                const pathSegments = [];
                const firstCurve = loop.curveLoop.curves[0];

                pathSegments.push(`M ${firstCurve.startX.toFixed(3)} ${firstCurve.startY.toFixed(3)}`);

                for (const curve of loop.curveLoop.curves) {
                    const curveType = curve.constructor.name;
                    if (!inspectedTypes.has(curveType)) {
                        inspectedTypes.add(curveType);
                        console.log(`[curve] type='${curveType}' fields:`, Object.keys(curve), curve);
                    }
                    pathSegments.push(curveToPath(curve));
                }
                pathSegments.push('Z');
                pathDataForShape.push(pathSegments.join(' '));
            }

            const finalPathD = pathDataForShape.join(' ');
            if (finalPathD) {
                svgParts.push(`<path fill="${colorCss}" fill-rule="evenodd" d="${finalPathD}" />`);
            }
        }

        svgParts.push('</svg>');

        console.log(`SVG export completed successfully. Generated ${svgParts.length - 2} path elements.`);
        return svgParts.join('\n');
    }

    function saveSvg(svgString, fileName) {
        if (!svgString) {
            console.error("Nothing to save. SVG string is empty.");
            return;
        }
        const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        console.log(`File '${fileName}' has been sent for download.`);
    }

    console.log("Starting SVG export script...");
    try {
        if (typeof window.temp1 === 'undefined') {
            throw new Error("Global variable 'temp1' not found.");
        }

        const svgContent = exportToSvg(window.temp1);

        if (svgContent) {
            const originalFilename = window.temp1.originalFilename || 'image';
            const filenameWithoutExt = originalFilename.substring(0, originalFilename.lastIndexOf('.')) || originalFilename;
            saveSvg(svgContent, `${filenameWithoutExt}.svg`);
        }
    } catch (e) {
        console.error("An error occurred during export:", e);
    }
    console.log("SVG export script finished.");

})();
