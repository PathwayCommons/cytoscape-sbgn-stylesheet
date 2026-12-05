/* global describe, it */
const expect = require('chai').expect;
const element = require('../src/sbgnStyle/element');
const entityPoolNodes = require('../src/sbgnStyle/glyph/entityPoolNodes');
const auxiliaryItems = require('../src/sbgnStyle/glyph/auxiliaryItems');

global.DOMParser = function () {};
global.DOMParser.prototype.parseFromString = function (value) {
  return { documentElement: { outerHTML: value } };
};

const makeNode = (className, states, infos, clonemarker=false) => ({
  data (key) {
    return {
      class: className,
      stateVariables: states,
      unitsOfInformation: infos,
      clonemarker: clonemarker
    }[key];
  }
});

const state = (variable, value) => ({ state: { variable, value } });
const info = (text) => ({ label: { text } });
const renderedLabels = (rendered) => rendered.bgImage.reduce((labels, image) => {
  const svg = decodeURIComponent(image);
  const text = svg.match(/<text[^>]*>([\s\S]*?)<\/text>/);
  if (text) labels.push(text[1]);
  return labels;
}, []);

describe('auxiliary item rendering', () => {
  it('renders each state variable on a separate row', () => {
    const node = makeNode('macromolecule', [state('activity', 'active'), state('location', 'nucleus')], []);
    const rendered = entityPoolNodes.macromolecule(node);
    const images = rendered.bgImage.map(image => decodeURIComponent(image));

    expect(images.join(' ')).to.contain('active@activity');
    expect(images.join(' ')).to.contain('nucleus@location');
    expect(rendered.bgPosY).to.deep.equal(['0px', '53px']);
  });

  it('renders GCLM labels in the same order on each render', () => {
    const node = makeNode('macromolecule', [state('', 'active'), state('', 'demethylate')], [info('mt:RNA')]);
    const firstRender = entityPoolNodes.macromolecule(node);
    const secondRender = entityPoolNodes.macromolecule(node);
    const expected = ['mt:RNA', 'active', 'demethylate'];

    expect(renderedLabels(firstRender)).to.deep.equal(expected);
    expect(renderedLabels(secondRender)).to.deep.equal(expected);
  });

  it('renders both TTC5 phosphorylation states in input order on each render', () => {
    const node = makeNode('macromolecule', [state('203', 'p'), state('221', 'p')], []);
    const firstRender = entityPoolNodes.macromolecule(node);
    const secondRender = entityPoolNodes.macromolecule(node);
    const expected = ['p@203', 'p@221'];

    expect(renderedLabels(firstRender)).to.deep.equal(expected);
    expect(renderedLabels(secondRender)).to.deep.equal(expected);
  });

  it('renders each unit of information on a separate row', () => {
    const node = makeNode('macromolecule', [], [info('kind: receptor'), info('label: EGFR')]);
    const rendered = entityPoolNodes.macromolecule(node);
    const images = rendered.bgImage.map(image => decodeURIComponent(image));

    expect(images.join(' ')).to.contain('kind: receptor');
    expect(images.join(' ')).to.contain('label: EGFR');
    expect(rendered.bgPosY).to.deep.equal(['0px', '53px']);
  });

  it('renders multiple units of information in input order on each render', () => {
    const node = makeNode('macromolecule', [], [info('kind: receptor'), info('label: EGFR'), info('mt:RNA')]);
    const firstRender = entityPoolNodes.macromolecule(node);
    const secondRender = entityPoolNodes.macromolecule(node);
    const expected = ['kind: receptor', 'label: EGFR', 'mt:RNA'];

    expect(renderedLabels(firstRender)).to.deep.equal(expected);
    expect(renderedLabels(secondRender)).to.deep.equal(expected);
  });

  it('keeps state rows below information rows with a clear label area between them', () => {
    const node = makeNode('complex', [state('activity', 'active'), state('location', 'nucleus')], [info('kind: receptor'), info('label: Protein A')]);
    const rendered = entityPoolNodes.complex(node);

    expect(rendered.bgPosY).to.deep.equal(['0px', '26px', '82px', '108px']);
    expect(element.height(node)).to.equal(134);
  });

  it('sizes long state-variable capsules and complex nodes without clipping', () => {
    const first = state('phosphorylation', 'yes');
    const second = state('conformation', 'open');
    const node = makeNode('complex', [first, second], [info('kind: complex'), info('label: Protein B')]);
    const rendered = entityPoolNodes.complex(node);
    const images = rendered.bgImage.map(image => decodeURIComponent(image));
    const firstWidth = auxiliaryItems.stateVariableWidth(first, 14, 24);
    const secondWidth = auxiliaryItems.stateVariableWidth(second, 14, 24);
    const imageWidth = Number(images[0].match(/<svg[^>]*width='([^']+)'/)[1]);

    expect(images.join(' ')).to.contain('yes@phosphorylation');
    expect(images.join(' ')).to.contain('open@conformation');
    expect(imageWidth).to.be.at.least(Math.max(firstWidth, secondWidth));
    expect(element.width(node)).to.be.at.least(Math.max(firstWidth, secondWidth));
    expect(rendered.bgPosY).to.deep.equal(['0px', '26px', '82px', '108px']);
  });

  it('keeps background image option arrays aligned for each supported node type', () => {
    const nodeTypes = [
      ['unspecified entity', entityPoolNodes.unspecifiedEntity],
      ['simple chemical', entityPoolNodes.simpleChemical],
      ['macromolecule', entityPoolNodes.macromolecule],
      ['nucleic acid feature', entityPoolNodes.nucleicAcidFeature],
      ['complex', entityPoolNodes.complex],
      ['perturbing agent', entityPoolNodes.perturbingAgent]
    ];

    nodeTypes.forEach(([className, render]) => {
      [
        makeNode(className, [], [info('one item')]),
        makeNode(className, [state('first', 'yes'), state('second', 'no')], [info('one'), info('two')])
      ].forEach(node => {
        const rendered = render(node);
        ['bgWidth', 'bgPosX', 'bgPosY', 'bgFit'].forEach(property => {
          expect(rendered[property], `${className} ${property}`).to.have.length(rendered.bgImage.length);
        });
      });
    });
  });

  it('keeps the clone marker after laying out multiple auxiliary items', () => {
    const node = makeNode('macromolecule', [state('first', 'yes'), state('second', 'no')], [info('one'), info('two')], true);
    const rendered = entityPoolNodes.macromolecule(node);

    expect(rendered.bgImage).to.have.length(5);
    expect(rendered.bgPosY[4]).to.equal('122px');
    expect(rendered.bgImage).to.have.length(rendered.bgWidth.length);
  });

  it('widens nodes to fit auxiliary labels and keeps the default size for single items', () => {
    const single = makeNode('macromolecule', [state('p', 'P')], []);
    const multiple = makeNode('macromolecule', [state('activity', 'phosphorylated')], [info('long unit of information label')]);

    expect(element.width(single)).to.equal(96);
    expect(element.width(multiple)).to.be.greaterThan(96);
  });
});
