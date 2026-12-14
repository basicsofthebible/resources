'use strict';

const LAYERS = {
    approve: {label: 'Biblical event locations', dot: 'approve',
        description: 'Reviewed localities associated with events in the biblical inventory.'},
    approve_approximate: {label: 'Approximate biblical event locations', dot: 'approve_approximate',
        description: 'Biblical event localities with a documented geographic qualification.'},
    intertestamental: {label: 'Intertestamental events', dot: 'intertestamental',
        description: 'Selected conflicts from the period between the Old and New Testaments.'},
    historical: {label: 'Contemporaneous battles', dot: 'historical-dot',
        description: 'Dated battles and campaigns that can be filtered by year and region.'}
};
const CANONICAL_LAYERS = ['approve', 'approve_approximate'];
const BASEMAPS = [
  [
    "EOX Terrain Light",
    "https://tiles.maps.eox.at/wmts/1.0.0/terrain-light_3857/default/g/{z}/{y}/{x}.jpg",
    16,
    "Data <a href=\"https://www.openstreetmap.org/copyright\">© OpenStreetMap contributors</a> and <a href=\"https://maps.eox.at/\">others</a>. Rendering © <a href=\"https://eox.at/\">EOX</a> | <a href=\"https://maps.eox.at/\">EOX::Maps</a>"
  ],
  [
    "EOX Sentinel-2 Cloudless",
    "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg",
    14,
    "<a href=\"https://cloudless.eox.at/\">EOxCloudless</a> by <a href=\"https://eox.at/\">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2016) | <a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> | <a href=\"https://maps.eox.at/\">EOX::Maps</a>"
  ]
];
const SCOPES = {
    Core: [33, 29, 45, 37],
    Expanded: [31, 27, 47, 39],
    'Ancient Near East': [25, 22, 63, 43],
    'Mediterranean and Near East': [-10, 22, 65, 48],
    Worldwide: null
};
const HISTORICAL_PERIODS = [
    ['all', 'All dates', null, null],
    ['before-2000', 'Before 2000 BC', null, -2001],
    ['2000-1501', '2000\u20131501 BC', -2000, -1501],
    ['1500-1201', '1500\u20131201 BC', -1500, -1201],
    ['1200-1001', '1200\u20131001 BC', -1200, -1001],
    ['1000-601', '1000\u2013601 BC', -1000, -601],
    ['600-401', '600\u2013401 BC', -600, -401],
    ['400-1', '400\u20131 BC', -400, -1],
    ['ad-1-100', 'AD 1\u2013100', 1, 100],
];
const DEFAULT_SCOPE = 'Ancient Near East';
const MAP_MAX_ZOOM = 20;
const SEPARATOR = ' · ';
const DATA = {
    inventory: 'data/biblical_military_events.json',
    geography: 'data/biblical_military_events.geojson',
    history: 'data/contemporaneous_battles.geojson',
    intertestamental: 'data/intertestamental_military_events.geojson'
};

function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
}

function safeLink(url, label) {
    try {
        const target = new URL(url);
        if (target.protocol === 'https:' && !target.username && !target.password) {
            const link = element('a', label);
            link.href = target.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            return link;
        }
    } catch (error) {
        if (!(error instanceof TypeError)) throw error;
    }
    return document.createTextNode(label);
}

function displayLabel(value) {
    if (!value) return 'Not recorded';
    const label = String(value).replaceAll('_', ' ').toLowerCase();
    return label[0].toUpperCase() + label.slice(1);
}

function formatDate(assertion) {
    const raw = assertion.source_date_raw || assertion.source_date_normalized;
    if (!raw) return document.createTextNode('Undated');
    const match = /^([+-]?\d+)(?:-(\d{2})-(\d{2}))?(?:T\d{2}:\d{2}:\d{2}Z)?$/.exec(raw);
    if (!match) return document.createTextNode(raw.replace(/[–�]/g, '-'));
    const year = Number(match[1]);
    let label = Math.abs(year) + (year < 0 ? ' BCE' : ' CE');
    if (match[2] && assertion.date_precision === 'day') label += ' (' + match[2] + '-' + match[3] + ')';
    else if (assertion.date_precision === 'unknown') label += ' (precision unknown)';
    const date = element('span', label);
    date.title = raw;
    return date;
}

function chronology(assertions) {
    const section = element('div', null, 'chronology');
    const source = element('ul');
    const context = element('ul');
    for (const assertion of assertions) {
        const item = element('li');
        const labels = {wikidata: 'Wikidata', theographic_events: 'Theographic'};
        const credit = [labels[assertion.source_key] || assertion.source_key, assertion.source_record_id]
            .filter(Boolean).join(SEPARATOR);
        item.append(formatDate(assertion), ' ', element('small', credit));
        (assertion.interpretation === 'contextual_only' ? context : source).append(item);
    }
    section.append(element('strong', 'Source chronology'), source.childElementCount ? source :
        element('p', 'Undated' + SEPARATOR + 'no event-level date', 'undated'));
    if (context.childElementCount) {
        const details = element('details');
        details.append(element('summary', 'Context chronology (broader records)'), context);
        section.append(details);
    }
    return section;
}

function sourceRecords(records, catalog) {
    const list = element('ul');
    const browseUrl = catalog.theographic_events.source_url
        .replace('https://raw.githubusercontent.com/', 'https://github.com/')
        .replace(/^(https:\/\/github\.com\/[^/]+\/[^/]+\/)/, '$1blob/');
    for (const {source_key: key, source_record_id: id, relationship} of records) {
        let link;
        if (key === 'wikidata' && /^Q[0-9]+$/.test(id || '')) {
            link = safeLink('https://www.wikidata.org/entity/' + id, 'Wikidata ' + id);
        } else if (key === 'theographic_events' && /^rec[A-Za-z0-9]+$/.test(id || '')) {
            link = safeLink(browseUrl + '#:~:text=' + id, 'Theographic ' + id);
        } else {
            continue;
        }
        const item = element('li');
        item.append(link);
        if (relationship === 'context' || relationship === 'candidate') item.append(' (' + relationship + ')');
        list.append(item);
    }
    return list;
}

const SOURCE_HOMEPAGES = {
    theographic: 'https://theographic.netlify.app/',
    wikidata: 'https://www.wikidata.org/'
};

function popupCredits(target, useTheographic, useWikidata) {
    if (useTheographic) {
        target.append(safeLink(SOURCE_HOMEPAGES.theographic, 'Theographic'), SEPARATOR + 'CC BY-SA 4.0');
    }
    if (useWikidata) {
        if (useTheographic) target.append(SEPARATOR);
        target.append(safeLink(SOURCE_HOMEPAGES.wikidata, 'Wikidata'), SEPARATOR + 'CC0');
    }
}

function appendFields(target, fields) {
    const rows = element('dl');
    for (const [label, value] of fields) {
        if (value) rows.append(element('dt', label), element('dd', value));
    }
    if (rows.childElementCount) target.append(rows);
}

function biblicalPopup(props, catalog, description) {
    const card = element('section', null, 'battle-card');
    card.dataset.eventId = props.event_id;
    const approval = props.approval_disposition;
    card.append(element('div', props.event_name, 'battle-heading'),
        element('span', LAYERS[approval].label, 'battle-badge ' + approval));
    appendFields(card, [['Place', props.place_name], ['Scripture', props.scripture_references.join(SEPARATOR)]]);
    if (description) card.append(element('p', description));
    if (props.uncertainty_qualification) {
        card.append(element('p', props.uncertainty_qualification, 'locality-qualification'));
    }
    card.append(chronology(props.chronology));
    const details = element('details', null, 'popup-details');
    details.append(element('summary', 'Sources and location details'));
    appendFields(details, [
        ['Event ID', props.event_id], ['Event type', displayLabel(props.event_type)],
        ['Geographic role', displayLabel(props.location_role)],
        ['Role evidence', props.role_evidence_ref]
    ]);
    const records = sourceRecords(props.external_identifiers, catalog);
    if (records.childElementCount) details.append(records);
    card.append(details);
    const keys = props.source_attribution.map(source => source.source_key);
    const credits = element('p', null, 'popup-credit');
    popupCredits(credits, keys.some(key => key.startsWith('theographic_')), keys.includes('wikidata'));
    if (props.coordinate_source) {
        if (credits.hasChildNodes()) credits.append(SEPARATOR);
        credits.append(safeLink(props.coordinate_source.url, props.coordinate_source.credit));
    }
    if (credits.hasChildNodes()) card.append(credits);
    return card;
}

function clusterGroup(radius, size, className) {
    return L.markerClusterGroup({
        showCoverageOnHover: false, spiderfyOnMaxZoom: true, zoomToBoundsOnClick: true,
        animate: false, maxClusterRadius: radius,
        iconCreateFunction(cluster) {
            return L.divIcon({html: element('span', cluster.getChildCount()), className, iconSize: [size, size]});
        }
    });
}

function scopeContains(bounds, lon, lat) {
    return !bounds || (bounds[0] <= lon && lon <= bounds[2] && bounds[1] <= lat && lat <= bounds[3]);
}

async function fetchData(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Could not load ' + path + ' (HTTP ' + response.status + ')');
    return response.json();
}

async function initializeMap() {
    const [inventory, geography, history, intertestamental] = await Promise.all(Object.values(DATA).map(fetchData));
    const catalog = Object.fromEntries(inventory.attribution.map(entry => [entry.source_key, entry]));
    const descriptions = new Map(inventory.events.map(event => [event.event_id, event.public_description]));
    const map = L.map('map', {maxZoom: MAP_MAX_ZOOM, preferCanvas: true});
    const baseLayers = Object.fromEntries(BASEMAPS.map(([label, url, maxNativeZoom, attribution]) => [
        label, L.tileLayer(url, {attribution, maxNativeZoom, maxZoom: MAP_MAX_ZOOM,
            referrerPolicy: 'strict-origin-when-cross-origin'})
    ]));
    baseLayers[BASEMAPS[0][0]].addTo(map);

    const groups = Object.fromEntries(CANONICAL_LAYERS.map(key => [key, L.featureGroup().addTo(map)]));
    const biblicalCluster = clusterGroup(38, 34, 'battle-cluster').addTo(map);
    const biblicalMarkers = Object.fromEntries(CANONICAL_LAYERS.map(key => [key, []]));
    const mappedEvents = new Set();
    const bounds = [];
    const features = geography.features.slice().sort((a, b) => a.id.localeCompare(b.id));
    for (const feature of features) {
        const props = feature.properties;
        const [lon, lat] = feature.geometry.coordinates;
        const approval = props.approval_disposition;
        const dot = element('span', null, 'battle-dot ' + approval);
        dot.setAttribute('aria-hidden', 'true');
        const icon = L.divIcon({html: dot, className: 'battle-icon', iconSize: [20, 20], iconAnchor: [10, 10], popupAnchor: [0, -10]});
        const marker = L.marker([lat, lon], {
            icon, title: props.event_name, keyboard: true, inventoryEventId: props.event_id,
            inventoryGeoId: feature.id, approvalDisposition: approval
        }).bindPopup(eventPopup(() => biblicalPopup(props, catalog, descriptions.get(props.event_id))))
          .bindTooltip(element('span', props.event_name));
        biblicalMarkers[approval].push(marker);
        bounds.push([lat, lon]);
        mappedEvents.add(props.event_id);
    }
    biblicalCluster.addLayers(Object.values(biblicalMarkers).flat());
    if (bounds.length) {
        // Keep the previous bounds-based zoom at each viewport size.
        const zoom = Math.min(10, map.getBoundsZoom(bounds, false, L.point(56, 175)));
        map.setView([31.7771895, 35.234978], zoom);
    }
    const historicalOverlay = L.featureGroup();
    const intertestamentalMap = installIntertestamental(map, intertestamental);
    const layers = {...groups, intertestamental: intertestamentalMap.cluster, historical: historicalOverlay};
    const overlays = Object.fromEntries(Object.entries(LAYERS).map(([key, entry]) => [entry.label, layers[key]]));
    const layerControl = L.control.layers(baseLayers, overlays, {position: 'topright', collapsed: false}).addTo(map);
    map.on('overlayadd overlayremove', event => {
        const approval = Object.keys(groups).find(key => groups[key] === event.layer);
        if (!approval) return;
        if (event.type === 'overlayadd') biblicalCluster.addLayers(biblicalMarkers[approval]);
        else biblicalCluster.removeLayers(biblicalMarkers[approval]);
    });
    const historyMap = installHistory(map, historicalOverlay, history, intertestamentalMap);
    renderAbout(inventory, mappedEvents, biblicalMarkers, history, intertestamental, catalog);
    document.getElementById('map-status').hidden = true;
    installCompactControls(map, layerControl, historicalOverlay);
    return {map, layers, biblicalCluster, historyMap, catalog, features, inventory, history, intertestamentalMap};
}


function intertestamentalPopup(props) {
    const card = element('article', null, 'battle-card');
    card.append(element('div', props.name, 'battle-heading'),
        element('span', LAYERS.intertestamental.label, 'battle-badge intertestamental'));
    const {date, geography, references} = props;
    const dateSources = {
        original_export: 'Original Wikidata export (claim details unavailable)',
        wikidata_P580: 'Wikidata start time (P580)',
        wikidata_P585: 'Wikidata point in time (P585)',
        wikidata_rdf_P585: 'Wikidata RDF · normalized point year (P585)'
    };
    appendFields(card, [
        ['Source year', formatHistoricalYear(date.year) +
            (date.source === 'wikidata_rdf_P585' ? '' : ' (precision unknown)')],
        ['Parent war', props.parentWars.join(SEPARATOR)]
    ]);
    if (date.titleYearDisagrees) {
        card.append(element('p', 'The year in the source title differs from the encoded source year.'));
    }
    card.append(element('p', geography.qualification, 'locality-qualification'));
    const eventRefs = [...references.eventVerses, references.eventPassages].filter(Boolean);
    card.append(element('p', eventRefs.length ? 'Event references: ' + eventRefs.join(SEPARATOR) :
        'No direct event reference is recorded.'));
    const details = element('details', null, 'popup-details');
    details.append(element('summary', 'Sources and location details'));
    appendFields(details, [
        ['Date source', dateSources[date.source] || date.source],
        ['Source claim precision', date.source === 'wikidata_rdf_P585' ? date.precision : null]
    ]);
    card.append(details);
    const credits = element('p', null, 'popup-credit');
    credits.append(safeLink('https://www.wikidata.org/entity/' + encodeURIComponent(props.qid), props.qid), SEPARATOR);
    popupCredits(credits, true, true);
    card.append(credits);
    return card;
}

function installIntertestamental(map, data) {
    const cluster = clusterGroup(38, 34, 'battle-cluster intertestamental-cluster');
    const intersections = new Map(data.features.map(feature => [String(feature.geometry.coordinates), []]));
    function register(marker, key, group) {
        intersections.get(key)?.push({marker, group});
    }

    // Separate clusters preserve independent controls. Popup links expose markers
    // that would otherwise be covered by a marker from another overlay.
    function addNearbyLinks(card, current, key) {
        const isVisible = ({marker, group}) => map.hasLayer(group) && group.hasLayer(marker);
        const others = (intersections.get(key) || []).filter(entry => entry.marker !== current && isVisible(entry));
        if (!others.length) return card;
        const section = element('section', null, 'colocated-events');
        section.append(element('strong', 'Also at this location'));
        for (const entry of others) {
            const button = element('button', entry.marker.options.title);
            button.type = 'button';
            button.addEventListener('click', () => {
                if (isVisible(entry)) {
                    entry.marker.getPopup().setLatLng(entry.marker.getLatLng()).openOn(map);
                } else {
                    button.remove();
                }
            });
            section.append(button);
        }
        card.append(section);
        return card;
    }

    const dot = element('span', null, 'battle-dot intertestamental');
    dot.setAttribute('aria-hidden', 'true');
    const icon = L.divIcon({html: dot.outerHTML, className: 'battle-icon', iconSize: [20, 20],
        iconAnchor: [10, 10], popupAnchor: [0, -10]});
    const markers = data.features.map(feature => {
        const props = feature.properties;
        const [lon, lat] = feature.geometry.coordinates;
        const key = String(feature.geometry.coordinates);
        const marker = L.marker([lat, lon], {icon, title: props.name, intertestamentalQid: props.qid});
        marker.bindPopup(eventPopup(() => addNearbyLinks(intertestamentalPopup(props), marker, key), false));
        marker.bindTooltip(element('span', props.name));
        register(marker, key, cluster);
        return marker;
    });
    cluster.addLayers(markers);
    return {cluster, register, addNearbyLinks};
}

function formatHistoricalYear(year) {
    return year < 0 ? Math.abs(year) + ' BC' : 'AD ' + year;
}

function parseHistoricalYear(value) {
    const label = value.trim().toUpperCase();
    if (/^[+-]?\d+$/.test(label)) return Number(label);
    const bc = /^(\d+)\s*BCE?$/.exec(label);
    if (bc) return -Number(bc[1]);
    const ad = /^(?:AD\s*(\d+)|(\d+)\s*(?:AD|CE))$/.exec(label);
    return ad ? Number(ad[1] || ad[2]) : NaN;
}

// Remove year zero from the continuous slider coordinate space.
function yearToSlider(year) {
    return year < 0 ? year : year - 1;
}

function sliderToYear(position) {
    return position < 0 ? position : position + 1;
}

function historicalMatches(row, bounds, [start, end]) {
    const [, , , lon, lat, year] = row;
    return scopeContains(bounds, lon, lat) && start <= year && year <= end;
}

function installHistoricalDates(history, onChange) {
    const years = history.features.map(feature => feature.properties.year)
        .filter(year => Number.isSafeInteger(year) && year !== 0);
    const min = Math.min(...years);
    const max = Math.max(...years);
    const fields = ['start', 'end'].map(side => document.getElementById('historical-' + side + '-year'));
    const sliders = ['start', 'end'].map(side => document.getElementById('historical-' + side + '-slider'));
    const track = document.querySelector('.historical-slider-track');
    const preset = document.getElementById('historical-period');
    const error = document.getElementById('historical-date-error');
    const presets = new Map(HISTORICAL_PERIODS.map(([id, label, start, end]) => [
        id, {label, start: Math.max(min, start ?? min), end: Math.min(max, end ?? max)}
    ]));
    preset.add(new Option('Custom range', 'custom'));
    preset.options[0].disabled = true;
    for (const [id, period] of presets) {
        preset.add(new Option(period.label, id));
        preset.options[preset.options.length - 1].disabled = period.start > period.end;
    }
    const low = yearToSlider(min);
    const high = yearToSlider(max);
    for (const slider of sliders) {
        slider.min = low;
        slider.max = high;
    }
    let range = [min, max];

    function setError(message, invalid = []) {
        error.textContent = message;
        error.hidden = !message;
        fields.forEach((field, i) => {
            if (invalid.includes(i)) field.setAttribute('aria-invalid', 'true');
            else field.removeAttribute('aria-invalid');
        });
    }

    function sync() {
        range.forEach((year, i) => {
            const position = yearToSlider(year);
            const label = formatHistoricalYear(year);
            fields[i].value = label;
            sliders[i].value = position;
            sliders[i].setAttribute('aria-valuetext', label);
            track.style.setProperty(i ? '--range-end' : '--range-start',
                (high === low ? 0 : (position - low) * 100 / (high - low)) + '%');
        });
        const matching = [...presets].find(([, period]) => period.start === range[0] && period.end === range[1]);
        preset.value = matching ? matching[0] : 'custom';
        setError('');
    }

    function setRange(start, end, {fromSlider = false} = {}) {
        const values = [start, end];
        if (values.some(year => !Number.isSafeInteger(year) || year === 0 || year < min || year > max) || start > end) {
            return false;
        }
        const changed = start !== range[0] || end !== range[1];
        range = values;
        sync();
        if (changed) onChange(fromSlider);
        return true;
    }

    function commitFields() {
        const values = fields.map(field => parseHistoricalYear(field.value));
        const invalid = values.flatMap((year, i) =>
            !Number.isSafeInteger(year) || year === 0 || year < min || year > max ? [i] : []);
        if (invalid.length) {
            setError('Enter a year from ' + formatHistoricalYear(min) + ' to ' + formatHistoricalYear(max) + '.', invalid);
        } else if (!setRange(...values)) {
            setError('Start year must be on or before end year.', [0, 1]);
        }
    }

    fields.forEach(field => {
        field.addEventListener('change', commitFields);
        field.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                commitFields();
            }
            if (event.key === 'Escape') sync();
        });
    });
    sliders.forEach((slider, i) => slider.addEventListener('input', () => {
        const year = sliderToYear(Number(slider.value));
        const [start, end] = i ? [range[0], Math.max(year, range[0])] : [Math.min(year, range[1]), range[1]];
        setRange(start, end, {fromSlider: true});
    }));
    preset.addEventListener('change', () => {
        const period = presets.get(preset.value);
        if (period) setRange(period.start, period.end);
    });
    document.getElementById('historical-reset').addEventListener('click', () => setRange(min, max));
    sync();
    return {setRange, getRange: () => [...range]};
}

function installHistory(inventoryMap, historicalOverlay, history, intertestamentalMap) {
    const rows = history.features.filter(feature => feature.properties.default_eligible === true).map(feature => {
        const props = feature.properties;
        return [feature.id, props.qid, props.name, ...feature.geometry.coordinates, props.year,
            props.parent_wars, props.date_provenance, props.date_precision, props.supplementary_locality];
    });
    const historicalData = {rows, scopes: SCOPES, defaultScope: DEFAULT_SCOPE};
    const panel = document.getElementById('historical-control');
    const selector = document.getElementById('historical-scope');
    for (const name of Object.keys(SCOPES)) selector.add(new Option(name, name));
    const control = L.control({position: 'bottomright'});
    control.onAdd = () => {
        panel.hidden = false;
        L.DomEvent.disableClickPropagation(panel);
        L.DomEvent.disableScrollPropagation(panel);
        L.DomEvent.on(panel, 'keydown', L.DomEvent.stopPropagation);
        return panel;
    };
    control.addTo(inventoryMap);

    // The overlay owns its marker cluster and never changes the map view.
    const historicalCluster = clusterGroup(38, 30, 'battle-cluster historical-cluster');
    const historicalSelector = document.getElementById('historical-scope');
    const historicalCount = document.getElementById('historical-count');
    const historicalMarkers = new Map();
    const historicalIcon = L.divIcon({
        html: '<span class="battle-dot historical-dot" aria-hidden="true"></span>',
        className: 'battle-icon', iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -9]
    });
    const provenanceLabels = {
        original_export: 'Original export · claim details unavailable',
        wikidata_P580: 'Wikidata · start time (P580)',
        wikidata_P585: 'Wikidata · point in time (P585)',
        subjectLabel_year: 'Year inferred from event name',
        wikidata_rdf_P580: 'Wikidata RDF · normalized start year (P580)',
        wikidata_rdf_P585: 'Wikidata RDF · normalized point year (P585)'
    };

    function historicalPopup(name, year, wars, provenance, qid, precision = 'unknown', locality) {
        const card = document.createElement('article');
        card.className = 'battle-card';
        const heading = document.createElement('div');
        heading.className = 'battle-heading';
        heading.textContent = name;
        card.append(heading, element('span', LAYERS.historical.label, 'battle-badge historical-category'));
        const details = document.createElement('dl');
        for (const [label, value] of [
            ['Year', formatHistoricalYear(year)],
            ['Supported date precision', precision],
            ['Parent war', wars.join(' · ') || 'Not recorded'],
            ['Date source', provenanceLabels[provenance] || provenance]
        ]) {
            const term = document.createElement('dt');
            const definition = document.createElement('dd');
            term.textContent = label;
            definition.textContent = value;
            details.append(term, definition);
        }
        card.append(details);
        const note = document.createElement('p');
        note.textContent = 'No confirmed biblical association. Points can represent associated localities.';
        card.append(note);
        const credit = element('p', null, 'popup-credit');
        credit.append(safeLink('https://www.wikidata.org/entity/' + encodeURIComponent(qid), qid), SEPARATOR);
        popupCredits(credit, false, true);
        if (locality) {
            card.append(element('p', locality.qualification, 'locality-qualification'));
            const source = locality.source;
            credit.append(SEPARATOR, 'Coordinates from ', safeLink(source.url, source.credit),
                ' (', safeLink(source.license_url, source.license), ')');
        }
        card.append(credit);
        return card;
    }

    function historicalMarker(row) {
        const [id, qid, name, lon, lat, year, wars, provenance, precision, locality] = row;
        if (!historicalMarkers.has(id)) {
            const marker = L.marker([lat, lon], {icon: historicalIcon, title: name, historicalId: id, qid});
            const key = String([lon, lat]);
            marker.bindPopup(eventPopup(() => intertestamentalMap.addNearbyLinks(
                historicalPopup(name, year, wars, provenance, qid, precision, locality), marker, key), false));
            intertestamentalMap.register(marker, key, historicalCluster);
            historicalMarkers.set(id, marker);
        }
        return historicalMarkers.get(id);
    }

    let visibleIds = new Set();
    let frame = null;
    const dates = installHistoricalDates(history, fromSlider => {
        if (fromSlider) {
            if (frame === null) frame = requestAnimationFrame(refreshHistorical);
        } else {
            refreshHistorical();
        }
    });

    function refreshHistorical() {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        const bounds = historicalData.scopes[historicalSelector.value];
        const range = dates.getRange();
        const matches = historicalData.rows.filter(row => historicalMatches(row, bounds, range));
        const count = matches.length.toLocaleString('en-US');
        if (!inventoryMap.hasLayer(historicalOverlay)) {
            historicalCount.textContent = 'Historical layer hidden' + SEPARATOR + count + ' matches';
            return;
        }
        const nextIds = new Set(matches.map(row => row[0]));
        const removed = [...visibleIds].filter(id => !nextIds.has(id)).map(id => historicalMarkers.get(id));
        const added = matches.filter(row => !visibleIds.has(row[0])).map(historicalMarker);
        if (removed.length) historicalCluster.removeLayers(removed);
        if (added.length) historicalCluster.addLayers(added);
        visibleIds = nextIds;
        historicalCount.textContent = matches.length ? count + ' historical markers' : 'No historical markers match';
    }

    historicalSelector.value = historicalData.defaultScope;
    historicalSelector.addEventListener('change', refreshHistorical);
    inventoryMap.on('overlayadd overlayremove', event => {
        if (event.layer !== historicalOverlay) return;
        if (event.type === 'overlayadd') {
            historicalCluster.addTo(inventoryMap);
            refreshHistorical();
        } else {
            historicalCluster.clearLayers();
            inventoryMap.removeLayer(historicalCluster);
            visibleIds = new Set();
            refreshHistorical();
        }
    });
    refreshHistorical();
    return {cluster: historicalCluster, markers: historicalMarkers, popup: historicalPopup,
        setDateRange: dates.setRange, getDateRange: dates.getRange};
}

function renderAbout(inventory, mappedEvents, biblicalMarkers, history, intertestamental, catalog) {
    const coverage = document.getElementById('about-coverage');
    const format = count => count.toLocaleString('en-US');
    coverage.append(
        element('li', format(inventory.events.length) + ' biblical inventory events' + SEPARATOR +
            format(mappedEvents.size) + ' mapped' + SEPARATOR +
            format(inventory.events.length - mappedEvents.size) + ' without a mapped location'),
        element('li', format(biblicalMarkers.approve.length) + ' reviewed locations' + SEPARATOR +
            format(biblicalMarkers.approve_approximate.length) + ' approximate locations'),
        element('li', format(intertestamental.features.length) + ' intertestamental events'),
        element('li', format(history.features.length) + ' dated historical records' + SEPARATOR +
            format(history.features.filter(feature => feature.properties.default_eligible).length) + ' eligible to display')
    );
    const sources = document.getElementById('about-sources');
    const theo = element('li');
    theo.append(safeLink(SOURCE_HOMEPAGES.theographic, 'Theographic'), SEPARATOR, 'Robert Rouse / Viz.Bible',
        SEPARATOR, safeLink(catalog.theographic_events.license_url, 'CC BY-SA 4.0'),
        SEPARATOR, safeLink(inventory.theographic_provenance.upstreamBibliography, 'Upstream source bibliography'));
    const wiki = element('li');
    wiki.append(safeLink(SOURCE_HOMEPAGES.wikidata, 'Wikidata'), SEPARATOR, 'Wikidata contributors',
        SEPARATOR, safeLink(catalog.wikidata.license_url, 'CC0 1.0'));
    const lineage = element('li');
    lineage.append('Selected and matched data from the ',
        safeLink(inventory.theographic_provenance.commitUrl, 'Theographic source collection'),
        ' and archived Wikidata records.');
    sources.append(theo, wiki, lineage);
    const geographyCredit = element('li', 'Biblical coordinates: ');
    inventory.geographic_attribution.forEach((source, index) => {
        if (index) geographyCredit.append(SEPARATOR);
        geographyCredit.append(safeLink(source.url, source.credit), ' (',
            safeLink(source.license_url, source.license), ')');
    });
    geographyCredit.append('. Some coordinates are rounded.');
    sources.append(geographyCredit);
}

const legend = document.getElementById('map-legend');
const aboutCategories = document.getElementById('about-categories');
for (const {label, dot, description} of Object.values(LAYERS)) {
    const item = element('li');
    const marker = element('span', null, 'battle-dot ' + dot);
    marker.setAttribute('aria-hidden', 'true');
    item.append(marker, label);
    legend.append(item);
    const aboutItem = element('li');
    aboutItem.append(element('strong', label), SEPARATOR, description);
    aboutCategories.append(aboutItem);
}
const aboutButton = document.getElementById('about-open');
const aboutDialog = document.getElementById('map-about');
aboutButton.addEventListener('click', () => aboutDialog.showModal());
aboutDialog.addEventListener('close', () => aboutButton.focus());

const compactViewport = window.matchMedia('(max-width: 767px), (max-height: 540px)');
const desktopPopupPan = new WeakMap();

function eventPopup(content, autoPan = true) {
    const popup = L.popup({maxWidth: 390, autoPan}).setContent(content);
    desktopPopupPan.set(popup, autoPan);
    popup.on('contentupdate', () => {
        // Leaflet measures and auto-pans immediately after this event.
        popup.options.autoPan = !compactViewport.matches && autoPan;
    });
    return popup;
}

function installCompactPopups(map) {
    const mapContainer = map.getContainer();
    const mapInterface = document.querySelector('.map-interface');
    const controls = ['.battle-title', '.compact-toolbar', '.leaflet-control-zoom']
        .map(selector => document.querySelector(selector));
    const attribution = mapContainer.querySelector('.leaflet-control-attribution');
    const keyboardPopups = new WeakSet();
    let currentPopup = null;
    let frame = 0;
    let zooming = false;
    let panOnOpen = false;

    function popupRoom() {
        const area = mapInterface.getBoundingClientRect();
        return {
            left: area.left,
            right: area.right,
            top: Math.max(...controls.map(control => control.getBoundingClientRect().bottom)) + 6,
            bottom: Math.min(area.bottom, attribution.getBoundingClientRect().top - 6)
        };
    }

    function fitPopup(panOnOpen) {
        if (!currentPopup) return;
        const popup = currentPopup;
        const container = popup.getElement();
        const card = container.querySelector('.battle-card');
        const compact = compactViewport.matches;
        popup.options.autoPan = !compact && desktopPopupPan.get(popup);
        if (!compact) {
            card.removeAttribute('tabindex');
            return;
        }
        card.tabIndex = 0;
        const room = popupRoom();
        container.style.setProperty('--popup-room-width', room.right - room.left + 'px');
        container.style.setProperty('--popup-room-height', Math.max(0, room.bottom - room.top) + 'px');
        container.style.removeProperty('--popup-shift-x');
        container.style.removeProperty('--popup-shift-y');

        const anchor = map.latLngToContainerPoint(popup.getLatLng()).x + mapContainer.getBoundingClientRect().left;
        const bounds = container.getBoundingClientRect();
        const centerShift = anchor - (bounds.left + bounds.right) / 2;
        const tipBottom = container.querySelector('.leaflet-popup-tip-container').getBoundingClientRect().bottom;
        const x = Math.max(room.left - bounds.left - centerShift,
            Math.min(0, room.right - bounds.right - centerShift));
        const y = Math.max(room.top - bounds.top, Math.min(0, room.bottom - tipBottom));

        if (panOnOpen && (Math.abs(x) >= 1 || Math.abs(y) >= 1)) {
            // Move the marker with the popup on open. Resizes and reflows keep the map view.
            const dx = Math.round(x);
            const dy = Math.round(y);
            map.fire('autopanstart');
            map.panBy([-dx, -dy], {animate: false});
            container.style.setProperty('--popup-shift-x', centerShift + x - dx + 'px');
            container.style.setProperty('--popup-shift-y', y - dy + 'px');
            container.removeAttribute('data-popup-detached');
        } else {
            container.style.setProperty('--popup-shift-x', centerShift + x + 'px');
            container.style.setProperty('--popup-shift-y', y + 'px');
            container.toggleAttribute('data-popup-detached', Math.abs(x) >= 1 || Math.abs(y) >= 1);
        }
    }

    function scheduleFit() {
        if (!currentPopup || frame || zooming) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            if (zooming) return;
            const pan = panOnOpen;
            panOnOpen = false;
            fitPopup(pan);
        });
    }

    const popupSize = new ResizeObserver(scheduleFit);
    map.on('popupopen', ({popup}) => {
        if (!desktopPopupPan.has(popup)) return;
        currentPopup = popup;
        const container = popup.getElement();
        popupSize.observe(container);
        if (!keyboardPopups.has(container)) {
            container.addEventListener('keydown', event => {
                const close = event.key === 'Escape' ||
                    (event.key === ' ' && event.target.matches('.leaflet-popup-close-button'));
                if (compactViewport.matches && close) {
                    event.preventDefault();
                    event.stopPropagation();
                    map.closePopup();
                    mapContainer.focus({preventScroll: true});
                }
            });
            keyboardPopups.add(container);
        }
        panOnOpen = true;
        scheduleFit();
    });
    map.on('popupclose', ({popup}) => {
        if (currentPopup !== popup) return;
        popupSize.unobserve(popup.getElement());
        currentPopup = null;
        panOnOpen = false;
    });
    map.on('zoomstart', () => { zooming = true; });
    map.on('zoomend', () => {
        zooming = false;
        scheduleFit();
    });
    map.on('move resize', scheduleFit);
    compactViewport.addEventListener('change', scheduleFit);
    return scheduleFit;
}

function installCompactTitle() {
    const title = document.querySelector('.battle-title');
    const subtitle = title.querySelector('.map-subtitle');
    const actions = title.querySelector('.title-actions');
    const links = [...actions.querySelectorAll('a')];
    const intro = document.querySelector('.compact-about-intro');
    const navigation = intro.querySelector('nav');

    function placeAboutContent() {
        const focused = document.activeElement;
        if (compactViewport.matches) {
            intro.prepend(subtitle);
            navigation.append(...links);
        } else {
            title.insertBefore(subtitle, actions);
            actions.append(...links);
        }
        if (links.includes(focused)) {
            const focusTarget = aboutDialog.open ? aboutDialog.querySelector('button') : aboutButton;
            focusTarget.focus();
        }
    }

    compactViewport.addEventListener('change', placeAboutContent);
    placeAboutContent();
}

function installCompactControls(map, layerControl, historicalOverlay) {
    const controls = document.querySelector('.compact-controls');
    const layersButton = document.getElementById('compact-layers-button');
    const filtersButton = document.getElementById('compact-filters-button');
    const layers = document.getElementById('compact-layers');
    const filters = document.getElementById('compact-filters');
    const layerSelector = layerControl.getContainer();
    const overlayList = layerSelector.querySelector('.leaflet-control-layers-overlays');
    const symbols = new Map([...document.querySelectorAll('#map-legend li')]
        .map(item => [item.textContent.trim(), item.querySelector('.battle-dot')]));
    const placements = [
        [layerSelector, layers],
        [document.querySelector('.battle-legend'), layers],
        [document.getElementById('historical-control'), filters]
    ].map(([node, panel]) => ({node, panel, parent: node.parentNode, next: node.nextSibling}));
    const panels = new Map([[layersButton, layers], [filtersButton, filters]]);
    let openButton = null;

    function addLayerSymbols() {
        for (const checkbox of overlayList.querySelectorAll('input[type="checkbox"]')) {
            const label = checkbox.nextElementSibling;
            if (label.classList.contains('battle-dot')) continue;
            const symbol = symbols.get(label.textContent.trim());
            if (symbol) checkbox.after(symbol.cloneNode(true));
        }
    }

    // Leaflet recreates its rows when layers change outside the selector.
    const layerRows = new MutationObserver(addLayerSymbols);

    function closePanel(restoreFocus = false) {
        if (!openButton) return;
        const button = openButton;
        openButton = null;
        panels.get(button).hidden = true;
        button.setAttribute('aria-expanded', 'false');
        if (restoreFocus) button.focus();
    }

    for (const [button, panel] of panels) {
        button.addEventListener('click', () => {
            const wasOpen = openButton === button;
            closePanel();
            if (wasOpen) return;
            map.closePopup();
            openButton = button;
            panel.hidden = false;
            button.setAttribute('aria-expanded', 'true');
        });
    }

    function updateFilterAvailability() {
        const available = map.hasLayer(historicalOverlay);
        if (!available && openButton === filtersButton) {
            const focusWasInside = filters.contains(document.activeElement);
            closePanel();
            if (focusWasInside) layersButton.focus();
        }
        if (!available && document.activeElement === filtersButton) layersButton.focus();
        filtersButton.hidden = !available;
    }

    function placeControls() {
        const compact = compactViewport.matches;
        const focused = document.activeElement;
        const placement = placements.find(({node}) => node.contains(focused));
        const focusedTrigger = panels.has(focused);
        closePanel();
        for (const {node, panel, parent, next} of placements) {
            if (compact) panel.append(node);
            else parent.insertBefore(node, next);
        }
        if (compact) {
            addLayerSymbols();
            layerRows.observe(overlayList, {childList: true});
        } else {
            layerRows.disconnect();
            for (const symbol of overlayList.querySelectorAll('.battle-dot')) symbol.remove();
        }
        controls.hidden = !compact;
        if (placement || focusedTrigger) {
            const trigger = placement?.panel === filters && !filtersButton.hidden ? filtersButton : layersButton;
            const target = compact ? trigger : placement ? focused : aboutButton;
            target.focus();
        }
    }

    document.addEventListener('click', event => {
        if (openButton && !controls.contains(event.target)) closePanel();
    }, {capture: true});
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && openButton) {
            event.preventDefault();
            event.stopPropagation();
            closePanel(true);
        }
    }, {capture: true});
    map.on('popupopen', () => closePanel());
    map.on('overlayadd overlayremove', updateFilterAvailability);
    compactViewport.addEventListener('change', placeControls);

    const mapContainer = map.getContainer();
    const fitOpenPopup = installCompactPopups(map);
    const measured = new Map([
        [document.querySelector('.battle-title'), '--compact-title-height'],
        [mapContainer.querySelector('.leaflet-control-attribution'), '--map-attribution-height']
    ]);
    const updateHeight = node => document.documentElement.style.setProperty(
        measured.get(node), node.getBoundingClientRect().height + 'px');
    const observer = new ResizeObserver(entries => {
        for (const {target} of entries) {
            if (target === mapContainer) {
                const size = map.getSize();
                if (size.x !== target.clientWidth || size.y !== target.clientHeight) {
                    map.invalidateSize({debounceMoveend: true});
                }
            } else {
                updateHeight(target);
            }
        }
        fitOpenPopup();
    });
    observer.observe(mapContainer);
    for (const node of measured.keys()) {
        updateHeight(node);
        observer.observe(node);
    }

    updateFilterAvailability();
    placeControls();
}

installCompactTitle();

const mapReady = initializeMap();
mapReady.catch(error => {
    const status = document.getElementById('map-status');
    status.textContent = 'Map data could not be loaded. Reload the page to try again.';
    status.hidden = false;
    console.error(error);
});
