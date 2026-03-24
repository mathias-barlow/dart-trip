import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import worldRaw from 'world-atlas/countries-110m.json'
import type { WorldTopology, CountryFeature } from '../types/world'

export const VIEW_WIDTH = 960
export const VIEW_HEIGHT = 500

export const projection = geoNaturalEarth1()
  .scale(153)
  .translate([VIEW_WIDTH / 2, VIEW_HEIGHT / 2])

export const pathGenerator = geoPath().projection(projection)

const topology = worldRaw as unknown as WorldTopology
export const countryFeatures = (feature(topology, topology.objects.countries)).features as CountryFeature[]
