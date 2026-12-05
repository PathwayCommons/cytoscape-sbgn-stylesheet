const textWidth = require('text-width');

const baseShapes = require('./baseShapes.js');
const sbgnData = require('../util/sbgn');

const measuredTextWidth = (text, fontSize, fontFamily) => {
  const measured = textWidth(text, { family: fontFamily, size: fontSize });
  return measured || text.length * fontSize * 0.6;
};

const unitOfInformationWidth = (uInfo, fontSize, padding=5) => {
  return measuredTextWidth(uInfo.label.text, fontSize, 'Helvetica Neue, Helvetica, sans-serif') + padding;
};

const stateVariableWidth = (stateVar, fontSize, padding=10) => {
  const text = sbgnData.stateVarLabel(stateVar);
  return Math.max(measuredTextWidth(text, fontSize, 'Helvetica Neue, Helvetica, sans-serif') + padding, 30);
};

const auxiliaryItems = {

  unitOfInformationWidth: unitOfInformationWidth,
  stateVariableWidth: stateVariableWidth,

  multiImgCloneMarker (x, y, width, height) {

    const cloneStyle = new Map()
    .set('stroke', '#6A6A6A')
    .set('stroke-width', '1')
    .set('fill', '#D2D2D2');

    return baseShapes.rectangle(x, y, width, height, cloneStyle);
  },

  multiImgUnitOfInformation (x, y, width, height, uInfo, borderWidth=3, fontSize=14, padding=5) {
    const text = uInfo.label.text;
    const uinfoRectStyle = new Map()
    .set('stroke', '#555555')
    .set('stroke-width', `${borderWidth}`)
    .set('fill', 'white')
    .set('fill-opacity', 1);


    const textStyle = new Map()
    .set('alignment-baseline', 'middle')
    .set('font-size', `${fontSize}px`)
    .set('font-family', 'Helvetica Neue, Helvetica, sans-serif')
    .set('text-anchor', 'middle');

    const uInfoWidth = unitOfInformationWidth(uInfo, fontSize, padding);

    const unitOfInformationSvg =
    `
      ${baseShapes.roundRectangle(x, y, uInfoWidth, height, uinfoRectStyle)}
      ${baseShapes.text(text, x + (uInfoWidth / 2), y + ( height / 2),  textStyle)}
    `;

    return unitOfInformationSvg;
  },

  multiImgStateVar (x, y, width, height, stateVar, borderWidth=3, fontSize=14, padding=10) {

    const stateVarStyle = new Map()
    .set('stroke', '#555555')
    .set('stroke-width', `${borderWidth}`)
    .set('fill', 'white')
    .set('fill-opacity', 1);

    const textStyle = new Map()
    .set('alignment-baseline', 'middle')
    .set('font-size', `${fontSize}px`)
    .set('font-family', 'Helvetica Neue, Helvetica, sans-serif')
    .set('text-anchor', 'middle');

    const w = stateVariableWidth(stateVar, fontSize, padding);
    const statevariableSvg =
    `
      ${baseShapes.stadium(x, y, w, height, stateVarStyle)}
      ${baseShapes.text(sbgnData.stateVarLabel(stateVar), x + ( w / 2 ), y + height / 2, textStyle)}
    `;

    return statevariableSvg;
  },

  cloneMarker (nodeWidth, nodeHeight, shapeFn, shapeFnArgs) {
    const clipId = 'clonemarker';

    const cloneMarkerStyle = new Map()
    .set('stroke', '#6A6A6A')
    .set('stroke-width', '1.5')
    .set('clip-path', `url(#${clipId})`)
    .set('fill', '#D2D2D2');

    const cloneMarkerSvg =
    `
      ${baseShapes.clipPath(clipId, baseShapes.rectangle,  [0, 3 * nodeHeight / 4, nodeWidth, nodeHeight, new Map()])}
      ${shapeFn(...shapeFnArgs, cloneMarkerStyle)}
    `;

    return cloneMarkerSvg;
  }
};

module.exports = auxiliaryItems;
