const sbgnData = require('./util/sbgn.js');
const textWidth = require('text-width');

const labelWidth = (label, size) => {
  const measured = textWidth(label, { family: 'Helvetica Neue, Helvetica, sans-serif', size: size });
  return measured || label.length * size * 0.6;
};

const auxiliaryWidth = (node) => {
  const uInfos = sbgnData.getUnitInfos(node);
  const sVars = sbgnData.getStateVars(node);
  if (uInfos.length + sVars.length < 2) return 0;

  const labels = uInfos.map(item => item.label.text)
  .concat(sVars.map(sbgnData.stateVarLabel))
  .concat(sbgnData.sbgnLabel(node) || '');
  return labels.reduce((max, label) => Math.max(max, labelWidth(label, 20) + 16), 60);
};

const auxiliaryHeight = (node) => {
  const count = sbgnData.getUnitInfos(node).length + sbgnData.getStateVars(node).length;
  const isComplex = sbgnData.sbgnClass(node).startsWith('complex');
  const rowHeight = isComplex ? 26 : 23;
  const cloneHeight = sbgnData.hasClonemarker(node) ? (isComplex ? 20 : 17) : 0;
  return count > 1 ? count * rowHeight + 30 + cloneHeight : 0;
};

const sbgnStyle = new Map()
.set('unspecified entity', {w: 32, h: 32, shape: 'ellipse'})
.set('simple chemical', {w: 48, h: 48, shape: 'ellipse'})
.set('simple chemical multimer', {w: 48, h: 48, shape: 'ellipse'})
.set('macromolecule', {w: 96, h: 48, shape: 'roundrectangle'})
.set('macromolecule multimer', {w: 96, h: 48, shape: 'roundrectangle'})
.set('nucleic acid feature', {w: 88, h: 56, shape: 'bottomroundrectangle'})
.set('nucleic acid feature multimer', {w: 88, h: 52, shape: 'bottomroundrectangle'})
.set('complex', {w: 10, h: 10, shape: 'cutrectangle'})
.set('complex multimer', {w: 10, h: 10, shape: 'cutrectangle'})
.set('source and sink', {w: 60, h: 60, shape: 'polygon'})
.set('perturbing agent', {w: 140, h: 60, shape: 'concavehexagon'})

.set('phenotype', {w: 140, h: 60, shape: 'hexagon'})
.set('process', {w:25, h: 25, shape: 'square'})
.set('uncertain process', {w:25, h: 25, shape: 'square'})
.set('omitted process', {w:25, h: 25, shape: 'square'})
.set('association', {w:25, h: 25, shape: 'ellipse'})
.set('dissociation', {w:25, h: 25, shape: 'ellipse'})

.set('compartment', {w: 50, h: 50, shape: 'barrel'})

.set('tag', {w: 100, h: 65, shape: 'tag'})
.set('and', {w: 40, h: 40, shape: 'ellipse'})
.set('or', {w: 40, h: 40, shape: 'ellipse'})
.set('not', {w: 40, h: 40, shape: 'ellipse'});

const sbgnArrowMap = new Map()
.set('necessary stimulation', 'triangle-cross')
.set('inhibition', 'tee')
.set('catalysis', 'circle')
.set('stimulation', 'triangle')
.set('production', 'triangle')
.set('modulation', 'diamond');

const elementStyle = {
  sbgnShape (node) {
    const sbgnClass = sbgnData.sbgnClass(node).replace(' multimer', '');
    const style = sbgnStyle.get(sbgnClass);
    return style ? style.shape : 'ellipse';
  },

  sbgnArrowShape (edge) {
    const sbgnClass = sbgnData.sbgnClass(edge);
    const shape = sbgnArrowMap.get(sbgnClass);
    return shape ? shape : 'none';
  },

  sbgnContent (node) {
    const sbgnClass = sbgnData.sbgnClass(node).replace(' multimer', '');
    let content = sbgnData.sbgnLabel(node);

    if (sbgnClass == 'and') {
      content = 'AND';
    }
    if (sbgnClass == 'or') {
      content = 'OR';
    }
    if (sbgnClass == 'not') {
      content = 'NOT';
    }
    if (sbgnClass == 'omitted process') {
      content = '\\\\';
    }
    if (sbgnClass == 'uncertain process') {
      content = '?';
    }

    return content;
  },

  dimensions (node) {
    const sbgnClass = sbgnData.sbgnClass(node);
    const dim = sbgnStyle.get(sbgnClass);
    if (dim == null) {
      throw new TypeError(`${sbgnClass} does not have a default width / height`);
    }
    return dim;
  },

  width (node) {
    return Math.max(this.dimensions(node).w, auxiliaryWidth(node));
  },

  height (node) {
    return Math.max(this.dimensions(node).h, auxiliaryHeight(node));
  }
};

module.exports = elementStyle;
