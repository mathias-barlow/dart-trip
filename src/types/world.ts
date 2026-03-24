import type * as TopoJSON from 'topojson-specification'

export interface WorldTopology extends TopoJSON.Topology {
  objects: {
    countries: TopoJSON.GeometryCollection
    land: TopoJSON.GeometryCollection
  }
}

export type CountryFeature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, never>>
