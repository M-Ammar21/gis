import L from 'leaflet';
import { useEffect } from 'react';
import { LayerGroup, MapContainer, TileLayer, useMap } from "react-leaflet";
import { DEFAULT_CENTER, DEFAULT_ZOOM } from "../../data/mapConfig.jsx";
import FeatureLayer from "./FeatureLayer";
import { LocateButton, ResetViewButton } from "./MapControls";

export default function MapCanvas({ basemap, features, onOpenDetail }) {
    return (
        <MapContainer
            center={DEFAULT_CENTER}
            className="z-0 h-full w-full"
            maxZoom={18}
            minZoom={4}
            zoom={DEFAULT_ZOOM}
            zoomControl={false}
        >
            <TileLayer attribution={basemap.attribution} url={basemap.url} />
            <LayerGroup>
                {features.map((feature) => (
                    <FeatureLayer
                        feature={feature}
                        key={feature.id}
                        onOpenDetail={onOpenDetail}
                    />
                ))}
            </LayerGroup>
            <FitFeatureBounds features={features} />
            <div className="leaflet-top leaflet-left">
                <div
                    className="leaflet-control flex flex-col overflow-hidden rounded border border-slate-200 bg-white shadow-sm"
                    style={{ marginLeft: "16px", marginTop: "80px" }}
                >
                    <ResetViewButton />
                    <LocateButton />
                </div>
            </div>
        </MapContainer>
    );
}

function FitFeatureBounds({ features }) {
    const map = useMap();

    useEffect(() => {
        const bounds = boundsFromFeatures(features);

        if (!bounds?.isValid()) {
            return;
        }

        map.fitBounds(bounds, {
            animate: true,
            maxZoom: 14,
            padding: [32, 32],
        });
    }, [features, map]);

    return null;
}

function boundsFromFeatures(features) {
    const points = features.flatMap((feature) => {
        if (feature.position) {
            return [feature.position];
        }

        if (feature.path) {
            return feature.path;
        }

        if (feature.polygon) {
            return feature.polygon;
        }

        return [];
    });

    if (points.length === 0) {
        return null;
    }

    return L.latLngBounds(points);
}
