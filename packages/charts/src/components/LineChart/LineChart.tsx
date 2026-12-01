/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Grid, XYChart } from '@visx/xychart';

import { Legend, Tooltip } from '@components/common/components';
import { colorAccessorByKey, getFirstDateTickLabel, getNonZeroLinearScaleDomain } from '@components/common/helpers';
import { getLinearScaleTicks } from '@components/common/helpers/getLinearScaleTicks';
import { useMargin } from '@components/common/hooks';
import { createTheme } from '@theme/createTheme';

import styles from './LineChart.module.scss';
import { Axes, MarkLine, Series } from './components';
import { createBackfilledSeries, getAreaFillColors } from './helpers';
import { type LineChartProps } from './types';
const Y_TICKS_LENGTH = 5;

export const LineChart = ({
    width,
    height,
    series,
    missingValueLabel,
    locale,
    hideGlyphs = false,
    hideArea = false,
    hideLegend = false,
    legendPosition = 'top',
    highlightNegativeValues = false,
    markLine,
    valueFormatter,
    tooltipValueFormatter,
    'aria-label': ariaLabel,
    dateGranularity,
}: LineChartProps) => {
    const backfilledSeries = createBackfilledSeries(series);
    const theme = createTheme(getAreaFillColors(series.length, backfilledSeries.length));

    const yDomain = getNonZeroLinearScaleDomain(series, markLine?.value ?? 0);
    const linearScaleTicks = getLinearScaleTicks(yDomain, Y_TICKS_LENGTH);
    const margin = useMargin({
        ticks: linearScaleTicks,
        tickLabelStyle: theme.axisStyles.y.left.tickLabel,
        valueFormatter,
        tickLength: theme.axisStyles.y.left.tickLength,
        firstXTickLabel: getFirstDateTickLabel(series, locale, dateGranularity),
    });

    return (
        <div className={styles.root}>
            {!hideLegend && legendPosition === 'top' && (
                <Legend names={series.map((series) => series.name)} style={'line'} />
            )}
            <XYChart
                accessibilityLabel={ariaLabel}
                theme={theme}
                xScale={{ type: 'time' }}
                yScale={{ type: 'linear', domain: yDomain }}
                height={height}
                width={width}
                margin={margin}
            >
                <Grid
                    key={'grid'}
                    rows
                    columns={false}
                    numTicks={Y_TICKS_LENGTH}
                    stroke={'var(--fc-grid-stroke-color)'}
                />
                <Axes
                    linearScaleTicks={linearScaleTicks}
                    valueFormatter={valueFormatter}
                    locale={locale}
                    series={series}
                    dateGranularity={dateGranularity}
                />
                <Series
                    series={series}
                    backfilledSeries={backfilledSeries}
                    hideGlyphs={hideGlyphs}
                    hideArea={hideArea}
                    highlightNegativeValues={highlightNegativeValues}
                />
                {markLine && <MarkLine {...markLine} />}
                <Tooltip
                    crossHairStyle={'line'}
                    hideGlyphs={false}
                    colorAccessor={(key) => colorAccessorByKey(key, series)}
                    missingValueLabel={missingValueLabel}
                    valueFormatter={tooltipValueFormatter ?? valueFormatter}
                    locale={locale}
                    dateGranularity={dateGranularity}
                />
            </XYChart>
            {!hideLegend && legendPosition === 'bottom' && (
                <Legend names={series.map((series) => series.name)} style={'line'} />
            )}
        </div>
    );
};
