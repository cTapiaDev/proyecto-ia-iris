import * as d3 from 'https://cdn.jsdelivr.net/npm/d3@7/+esm';

const renderScatterPlot = (dataset) => {
    const width = 800;
    const height = 500;
    const margin = { top: 30, right: 120, bottom: 60, left: 60 };

    d3.select('#d3-scatter').selectAll('*').remove();

    const svg = d3
        .select('#d3-scatter')
        .append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .attr('width', '100%')
        .attr('height', 'auto')
        .style('overflow', 'visible');

    const xMin = d3.min(dataset, (d) => d['sepal length (cm)']) - 0.2;
    const xMax = d3.max(dataset, (d) => d['sepal length (cm)']) + 0.2;

    const yMin = d3.min(dataset, (d) => d['sepal width (cm)']) - 0.2;
    const yMax = d3.max(dataset, (d) => d['sepal width (cm)']) + 0.2;

    const xScale = d3
        .scaleLinear()
        .domain([xMin, xMax])
        .range([margin.left, width - margin.right]);
    const yScale = d3
        .scaleLinear()
        .domain([yMin, yMax])
        .range([height - margin.bottom, margin.top]);
    const speciesList = ['setosa', 'versicolor', 'virginica'];
    const colorScale = d3
        .scaleOrdinal()
        .domain(speciesList)
        .range(['#10b981', '#3b82f6', '#f43f5e']);

    svg.append('g')
        .attr('transform', `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(xScale).ticks(8))
        .attr('font-size', '12px');
    svg.append('g')
        .attr('transform', `translate(${margin.left},0)`)
        .call(d3.axisLeft(yScale).ticks(8))
        .attr('font-size', '12px');

    const tooltip = d3.select('#tooltip');

    svg.selectAll('circle.data-point')
        .data(dataset)
        .enter()
        .append('circle')
        .attr('class', 'data-point')
        .attr('cx', (d) => xScale(d['sepal length (cm)']))
        .attr('cy', (d) => yScale(d['sepal width (cm)']))
        .attr('r', 0)
        .attr('fill', (d) => colorScale(d.species_name))
        .attr('opacity', 0.7)
        .style('cursor', 'pointer')
        .on('mouseover', (event, d) => {
            d3.select(event.currentTarget)
                .transition()
                .duration(200)
                .attr('r', 12)
                .attr('opacity', 1);
            tooltip
                .style('opacity', 1)
                .html(
                    `<strong>${d.species_name.toUpperCase()}</strong><br>Largo Sépalo: ${d['sepal length (cm)']} cm<br>Ancho Sépalo: ${d['sepal width (cm)']} cm`,
                )
                .style('left', `${event.pageX + 15}px`)
                .style('top', `${event.pageY - 30}px`);
        })
        .on('mouseout', (event) => {
            d3.select(event.currentTarget)
                .transition()
                .duration(200)
                .attr('r', 7)
                .attr('opacity', 0.7);
            tooltip.style('opacity', 0);
        })
        .transition()
        .duration(800)
        .delay((d, i) => i * 5)
        .attr('r', 7);

    const legend = svg
        .append('g')
        .attr('transform', `translate(${width - margin.right + 20}, ${margin.top})`);
    speciesList.forEach((specie, index) => {
        const legendRow = legend.append('g').attr('transform', `translate(0, ${index * 25})`);
        legendRow
            .append('circle')
            .attr('cx', 0)
            .attr('cy', 0)
            .attr('r', 6)
            .attr('fill', colorScale(specie));
        legendRow
            .append('text')
            .attr('x', 15)
            .attr('y', 4)
            .attr('font-size', '14px')
            .attr('fill', '#1e293b')
            .style('text-transform', 'capitalize')
            .text(specie);
    });
};

const renderParallelCoordinates = (dataset) => {
    const width = 800;
    const height = 500;
    const margin = { top: 50, right: 50, bottom: 40, left: 50 };

    d3.select('#d3-parallel-coords').selectAll('*').remove();

    const svg = d3
        .select('#d3-parallel-coords')
        .append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .attr('width', '100%')
        .attr('height', 'auto')
        .style('overflow', 'visible');

    const features = [
        'sepal length (cm)',
        'sepal width (cm)',
        'petal length (cm)',
        'petal width (cm)',
    ];

    const yScales = {};
    features.forEach((feature) => {
        yScales[feature] = d3
            .scaleLinear()
            .domain(d3.extent(dataset, (d) => d[feature]))
            .nice()
            .range([height - margin.bottom, margin.top]);
    });

    const xScale = d3
        .scalePoint()
        .domain(features)
        .range([margin.left, width - margin.right])
        .padding(0.5);

    const colorScale = d3
        .scaleOrdinal()
        .domain(['setosa', 'versicolor', 'virginica'])
        .range(['#10b981', '#3b82f6', '#f43f5e']);

    const tooltip = d3.select('#tooltip');

    const pathLine = (d) => {
        return d3.line()(
            features.map((feature) => [xScale(feature), yScales[feature](d[feature])]),
        );
    };

    svg.selectAll('.data-path')
        .data(dataset)
        .enter()
        .append('path')
        .attr('class', 'data-path')
        .attr('d', pathLine)
        .style('fill', 'none')
        .style('stroke', (d) => colorScale(d.species_name))
        .style('stroke-width', 1.5)
        .style('opacity', 0)
        .style('cursor', 'pointer')
        .on('mouseover', (event, d) => {
            d3.selectAll('.data-path').transition().duration(200).style('opacity', 0.05);
            d3.select(event.currentTarget)
                .transition()
                .duration(200)
                .style('opacity', 1)
                .style('stroke-width', 3);

            tooltip
                .style('opacity', 1)
                .html(
                    `<strong>${d.species_name.toUpperCase()}</strong><br>
                       SL: ${d['sepal length (cm)']} | SW: ${d['sepal width (cm)']}<br>
                       PL: ${d['petal length (cm)']} | PW: ${d['petal width (cm)']}`,
                )
                .style('left', `${event.pageX + 15}px`)
                .style('top', `${event.pageY - 30}px`);
        })
        .on('mouseout', () => {
            d3.selectAll('.data-path')
                .transition()
                .duration(200)
                .style('opacity', 0.5)
                .style('stroke-width', 1.5);
            tooltip.style('opacity', 0);
        })
        .transition()
        .duration(800)
        .delay((d, i) => i * 3)
        .style('opacity', 0.5);

    const axes = svg
        .selectAll('.axis')
        .data(features)
        .enter()
        .append('g')
        .attr('class', 'axis')
        .attr('transform', (d) => `translate(${xScale(d)}, 0)`);

    axes.each(function (d) {
        d3.select(this).call(d3.axisLeft(yScales[d]).ticks(6)).attr('font-size', '12px');
    });

    axes.append('text')
        .attr('y', margin.top - 20)
        .attr('x', 0)
        .style('text-anchor', 'middle')
        .style('font-size', '12px')
        .style('font-weight', 'bold')
        .style('fill', '#475569')
        .text((d) => d.replace(' (cm)', '').toUpperCase());
};

const initDashboard = async () => {
    try {
        const dataset = await d3.json('./data/iris_data.json');
        renderScatterPlot(dataset);
        renderParallelCoordinates(dataset);
    } catch (error) {
        console.error('Error loading JSON data:', error);
        document.getElementById('d3-scatter').innerHTML = '<p>Error al cargar los datos.</p>';
    }
};

initDashboard();
