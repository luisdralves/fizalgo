'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, Tabs } from '@heroui/react';
import { Fragment, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getMetal, Medal } from '@/components/medal';
import type { I18N } from '@/i18n';
import { Span } from '@/lib/span-enum';
import { type ChartData, getXpChart } from './actions';
import type { ContentIds, StatsPeople } from './content';

type Props = ContentIds & {
  statsPeople: StatsPeople;
  initialChartData: ChartData;
  i18n: Pick<I18N['common']['labels'], 'span'> & Pick<I18N['stats'], 'cards'>;
};

const selectableSpans = [Span.DAY, Span.WEEK, Span.MONTH, Span.YEAR];

export function StatsClient({ statsPeople, initialChartData, i18n, ...contentIds }: Props) {
  const [chartData, setChartData] = useState<ChartData>(initialChartData);
  const [span, setSpan] = useState<Span>(Span.WEEK);

  const getData = async (span: string) => {
    if (selectableSpans.includes(span as (typeof selectableSpans)[number])) {
      setSpan(span as Span);
      setChartData({ data: [], ticks: [], tooltips: [] });
      const newData = await getXpChart(span as Span, contentIds);
      setChartData(newData);
    }
  };

  return (
    <>
      <div className='flex w-full flex-wrap items-center justify-center gap-x-4'>
        {statsPeople.map(({ id, name, totalXp }, index) => (
          <Medal metalIndex={index} key={id} className='w-[calc(50%-16px)] odd:mb-4 last:odd:mt-4 even:mt-4'>
            <div className='font-semibold text-2xl'>{name}</div>
            <div className='scroll-m-20 px-2 font-extrabold text-6xl tracking-tight'>
              {Math.round(totalXp)}
              <span className='text-4xl'>{' XP'}</span>
            </div>
          </Medal>
        ))}
      </div>
      <Card className='w-full'>
        <CardHeader>
          <CardTitle>{i18n.cards.xpChart.title}</CardTitle>
          <CardDescription>{i18n.cards.xpChart.description}</CardDescription>
        </CardHeader>
        <CardContent className='pb-4'>
          <Tabs selectedKey={span} onSelectionChange={key => getData(String(key))} className='mx-auto mb-2 w-max'>
            <Tabs.ListContainer>
              <Tabs.List aria-label={i18n.cards.xpChart.title}>
                {selectableSpans.map(span => (
                  <Tabs.Tab key={span} id={span}>
                    {i18n.span[span].singular.toUpperCase()}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>

          <div className='h-[200px]'>
            {!!chartData.data.length && (
              <ResponsiveContainer width='100%' height='100%'>
                <LineChart
                  data={chartData.data}
                  margin={{
                    top: 16,
                    right: 16,
                    left: -16,
                    bottom: 0,
                  }}
                >
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload?.length) {
                        return (
                          <div className='grid gap-2 rounded-lg border bg-background p-2 shadow-sm'>
                            <span>{chartData.tooltips[label as number]}</span>
                            <div className='grid grid-cols-[max-content_1fr] items-center gap-x-2 gap-y-1'>
                              {payload.map(({ dataKey, stroke, value }) => (
                                <Fragment key={String(dataKey)}>
                                  <span className='text-lg'>
                                    {Number.isNaN(value) ? value : Number((value as number).toFixed(2))}
                                  </span>
                                  <span className='font-bold text-xs uppercase' style={{ color: stroke }}>
                                    {statsPeople.find(({ id }) => id === String(dataKey))?.name}
                                  </span>
                                </Fragment>
                              ))}
                            </div>
                          </div>
                        );
                      }

                      return null;
                    }}
                  />

                  <YAxis
                    domain={([dataMin, dataMax]) => {
                      const diff = dataMax - dataMin;
                      return [Math.max(0, Math.round(dataMin - 0.25 * diff)), Math.round(dataMax + 0.1 * diff)];
                    }}
                  />

                  <XAxis
                    dataKey={'x'}
                    tickFormatter={index => chartData.ticks[index]}
                    {...(span === Span.YEAR && { interval: 1 })}
                    {...(span === Span.DAY && { interval: 3 })}
                    {...(span === Span.MONTH && { interval: 2 })}
                  />
                  <CartesianGrid vertical={false} style={{ opacity: 0.05 }} />

                  {statsPeople.map(
                    ({ id }, index) =>
                      id !== 'x' && (
                        <Line
                          type='monotone'
                          strokeWidth={3}
                          stroke={`var(--metal-${getMetal(index)}-1)`}
                          key={id}
                          dataKey={id}
                          activeDot={{
                            r: 6,
                          }}
                          dot={false}
                          style={
                            {
                              opacity: 0.75,
                            } as React.CSSProperties
                          }
                        />
                      ),
                  )}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
