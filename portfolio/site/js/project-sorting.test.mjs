import test from 'node:test';
import assert from 'node:assert/strict';
import { sortProjects, validSort, defaultSort, sortOptions, saveCollectionState } from './project-sorting.js';

const ids = projects => projects.map(project => project.id);
test('newest first uses website publication time independently of the project year and featured position', () => {
    const projects = [
        {id:'first-upload',year:'2025',publishedAt:'2026-12-11T16:06:17.000Z',featuredOrder:1},
        {id:'last-upload',year:'2019',publishedAt:'2026-12-13T00:36:40.000Z',featuredOrder:9},
        {id:'middle-upload',year:'2022',publishedAt:'2026-12-12T08:25:12.000Z',featuredOrder:2},
    ];
    assert.equal(defaultSort, 'newest');
    assert.equal(sortOptions[0][0], 'newest');
    assert.equal(validSort(null), 'newest');
    assert.equal(validSort('unsupported'), 'newest');
    assert.deepEqual(ids(sortProjects(projects)), ['last-upload','middle-upload','first-upload']);
    assert.deepEqual(ids(sortProjects(projects, 'unsupported')), ['last-upload','middle-upload','first-upload']);
    assert.deepEqual(ids(sortProjects(projects, 'oldest')), ['first-upload','middle-upload','last-upload']);
    assert.deepEqual(ids(projects), ['first-upload','last-upload','middle-upload']);
});
test('new draft additions appear above the existing catalogue until their first publication is stamped', () => {
    const projects = [{id:'published',publishedAt:'2026-12-13T00:00:00.000Z'}, {id:'new'}];
    assert.deepEqual(ids(sortProjects(projects)), ['new','published']);
    assert.deepEqual(ids(sortProjects(projects, 'oldest')), ['published','new']);
    projects[1].publishedAt = '2026-12-14T00:00:00.000Z';
    assert.deepEqual(ids(sortProjects(projects)), ['new','published']);
    assert.equal(sortProjects([{id:'a',publishedAt:projects[1].publishedAt}, {id:'b',publishedAt:projects[1].publishedAt}])[0].id,'a');
});
test('featured ranking and natural names remain explicit visitor choices', () => {
    const projects = [{id:'a',title:'Project 10',featuredOrder:0}, {id:'b',title:'alpha',featuredOrder:2}, {id:'c',title:'Project 2',featuredOrder:1}, {id:'d',title:'ALPHA',featuredOrder:2}];
    assert.deepEqual(ids(sortProjects(projects, 'featured')), ['c','b','d','a']);
    assert.deepEqual(ids(sortProjects(projects, 'name-asc')), ['b','d','c','a']);
    assert.deepEqual(ids(sortProjects(projects, 'name-desc')), ['a','c','b','d']);
    assert.equal(validSort('featured'), 'featured');
});
test('the default has a clean URL while explicit Featured and other filters survive navigation', () => {
    const savedLocation = globalThis.location, savedHistory = globalThis.history;
    let result;
    globalThis.location = {href:'https://example.com/portfolio/category.html?id=logos-branding&preview=1'};
    globalThis.history = {state:{keep:true},replaceState(state,title,url){result=new URL(url);assert.deepEqual(state,{keep:true});}};
    try {
        saveCollectionState({sort:'newest',q:'logo'});
        assert.equal(result.searchParams.get('sort'),null);
        assert.equal(result.searchParams.get('id'),'logos-branding');
        assert.equal(result.searchParams.get('preview'),'1');
        assert.equal(result.searchParams.get('q'),'logo');
        saveCollectionState({sort:'featured'});
        assert.equal(result.searchParams.get('sort'),'featured');
    } finally {
        if (savedLocation === undefined) delete globalThis.location; else globalThis.location=savedLocation;
        if (savedHistory === undefined) delete globalThis.history; else globalThis.history=savedHistory;
    }
});
