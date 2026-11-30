import assert from 'node:assert/strict';
import test from 'node:test';
import { generateAssSubtitles, wrapAssLines } from '../cli/gen_ass.mjs';
import { CAPSULE_SCRIPTS } from '../src/capsules.ts';
import { getTotalCapsuleDuration, locateSceneAtTime } from '../src/renderer.ts';

test('ASS subtitles enforce VID-02 WrapStyle 0, margins >= 80, and <= 30 char lines', () => {
  for (const script of CAPSULE_SCRIPTS) {
    const ass = generateAssSubtitles(script);
    assert.match(ass, /WrapStyle: 0/);
    assert.match(ass, /PlayResX: 1080/);
    assert.match(ass, /PlayResY: 1920/);
    assert.match(ass, /,84,84,190,1/);

    for (const scene of script.scenes) {
      const wrapped = wrapAssLines(scene.subtitle, 30);
      const lines = wrapped.split('\\N');
      for (const line of lines) {
        assert.ok(
          line.length <= 30,
          `Line exceeds 30 chars in ${script.id}/${scene.id}: "${line}" (${line.length})`,
        );
      }
    }
  }
});

test('Capsule durations and scene lookup match cleanly', () => {
  for (const script of CAPSULE_SCRIPTS) {
    const total = getTotalCapsuleDuration(script);
    assert.ok(total >= 20 && total <= 45, `Unexpected duration ${total} in ${script.id}`);
    const first = locateSceneAtTime(script, 0);
    assert.equal(first.sceneIndex, 0);
    const last = locateSceneAtTime(script, total - 0.1);
    assert.equal(last.sceneIndex, script.scenes.length - 1);
  }
});

test('No capsule claims SaMD clinical diagnosis/prevention or recommends K+/Mg2+ pills', () => {
  const forbidden = /\b(diagnostica|cura|previene la hiponatremia|suplemento de potasio|dosis de magnesio|INAI)\b/i;
  for (const script of CAPSULE_SCRIPTS) {
    for (const scene of script.scenes) {
      assert.doesNotMatch(scene.headline, forbidden);
      assert.doesNotMatch(scene.subtitle, forbidden);
    }
  }
});
