import test from 'node:test';
import assert from 'node:assert/strict';
import { sortProjects, dateBounds, validSort } from './project-sorting.js';

const ids = projects => projects.map(project => project.id);
test('dates use real dates, year ranges and unknown dates last in both directions', () => {
    const projects = [
        { id: 'unknown' }, { id: 'range', year: '2023–2025' },
        { id: 'old', year: '2019' }, { id: 'precise', projectDate: '2024-08-12', year: '2019' },
        { id: 'month', year: '2024-06' }, { id: 'invalid', year: 'TBC' },
    ];
    assert.deepEqual(ids(sortProjects(projects, 'newest')), ['range', 'precise', 'month', 'old', 'unknown', 'invalid']);
    assert.deepEqual(ids(sortProjects(projects, 'oldest')), ['old', 'range', 'month', 'precise', 'unknown', 'invalid']);
    assert.equal(dateBounds('2024-02-30'), null);
    assert.equal(dateBounds('2023-02-29'), null);
    assert.equal(dateBounds('2024-13'), null);
    assert.equal(dateBounds('2025–2023'), null);
    assert.ok(dateBounds('2024-02-29'));
    assert.equal(sortProjects([{year:'2024', id:'a'}, {year:'2024', id:'b'}], 'newest')[0].id, 'a');
});
test('featured ranking, natural names and stable ties do not mutate the collection', () => {
    const projects = [{id:'a',title:'Project 10',featuredOrder:0}, {id:'b',title:'alpha',featuredOrder:2}, {id:'c',title:'Project 2',featuredOrder:1}, {id:'d',title:'ALPHA',featuredOrder:2}];
    assert.deepEqual(ids(sortProjects(projects)), ['c','b','d','a']);
    assert.deepEqual(ids(sortProjects(projects, 'name-asc')), ['b','d','c','a']);
    assert.deepEqual(ids(sortProjects(projects, 'name-desc')), ['a','c','b','d']);
    assert.deepEqual(ids(projects), ['a','b','c','d']);
    assert.equal(validSort('unsupported'), 'featured');
});
