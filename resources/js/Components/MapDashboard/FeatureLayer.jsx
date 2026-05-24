import L from 'leaflet';
import { Marker, Polygon, Polyline } from 'react-leaflet';
import FeaturePopup from './FeaturePopup';

const fallbackColor = '#2563eb';

export default function FeatureLayer({ feature, onOpenDetail }) {
    const style = styleForFeature(feature);
    const color = style.color ?? style.fillColor ?? fallbackColor;
    const fillColor = style.fillColor ?? style.color ?? fallbackColor;
    const weight = Number(style.weight ?? 3);
    const opacity = Number(style.opacity ?? 0.86);
    const fillOpacity = Number(style.fillOpacity ?? 0.22);

    if (feature.position) {
        return (
            <Marker icon={markerIcon(color)} position={feature.position}>
                <FeaturePopup feature={feature} onOpenDetail={onOpenDetail} />
            </Marker>
        );
    }

    if (feature.path) {
        return (
            <Polyline pathOptions={{ color, weight, opacity }} positions={feature.path}>
                <FeaturePopup feature={feature} onOpenDetail={onOpenDetail} />
            </Polyline>
        );
    }

    return (
        <Polygon pathOptions={{ color, fillColor, fillOpacity, opacity, weight }} positions={feature.polygon}>
            <FeaturePopup feature={feature} onOpenDetail={onOpenDetail} />
        </Polygon>
    );
}

function styleForFeature(feature) {
    const baseStyle = feature.style ?? {};
    const attribute = baseStyle.attribute;
    const value = attribute ? featureProperty(feature.properties, attribute) : null;
    const categoryStyle = value !== null ? categoryForValue(baseStyle.categories, value) : null;

    return {
        ...baseStyle,
        ...(categoryStyle ?? {}),
    };
}

function featureProperty(properties, attribute) {
    if (!properties || !attribute) {
        return null;
    }

    if (Object.prototype.hasOwnProperty.call(properties, attribute)) {
        return properties[attribute];
    }

    const normalizedAttribute = attribute.toLowerCase();
    const matchedKey = Object.keys(properties).find((key) => key.toLowerCase() === normalizedAttribute);

    return matchedKey ? properties[matchedKey] : null;
}

function categoryForValue(categories, value) {
    if (!categories || value === null || value === undefined) {
        return null;
    }

    const directKey = String(value);

    if (Object.prototype.hasOwnProperty.call(categories, directKey)) {
        return categories[directKey];
    }

    const normalizedValue = directKey.trim().toLowerCase();
    const matchedKey = Object.keys(categories).find((key) => key.trim().toLowerCase() === normalizedValue);

    return matchedKey ? categories[matchedKey] : null;
}

function markerIcon(color) {
    return L.divIcon({
        className: '',
        html: `<span style="display:block;width:18px;height:18px;border-radius:999px;background:${color};border:3px solid white;box-shadow:0 8px 18px rgba(15,23,42,.28)"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    });
}
