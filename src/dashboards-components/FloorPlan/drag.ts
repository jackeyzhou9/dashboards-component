import { Feature, MapBrowserEvent } from 'ol'
import { Coordinate } from 'ol/coordinate'
import { Geometry } from 'ol/geom'
import PointerInteraction from 'ol/interaction/Pointer'

export class DragInteraction extends PointerInteraction {
    private coordinate_: Coordinate | null = null
    private feature_: Feature | null = null
    private oldCoordinate_: Coordinate | null = null
    private hasInImgViewArea_: ((coordinate: Coordinate) => boolean) | null = null

    constructor(
        hasInImgViewArea: (coordinate: Coordinate) => boolean,
        getSelectedFeature: () => Feature<Geometry> | undefined
    ) {
        super({
            // 按下事件
            handleDownEvent: (evt: MapBrowserEvent<any>): boolean => {
                const map = evt.map
                const feature = map.forEachFeatureAtPixel(evt.pixel, feature => feature as Feature)
                if (
                    getSelectedFeature()?.get('type') !== 'draw' ||
                    getSelectedFeature()?.getId() !== feature?.getId()
                )
                    return false
                if (feature) {
                    this.coordinate_ = evt.coordinate
                    this.oldCoordinate_ = [...evt.coordinate]
                    this.feature_ = feature as Feature
                }
                return !!feature
            },
            // 拖动事件
            handleDragEvent: (evt: MapBrowserEvent<any>) => {
                if (!this.coordinate_ || !this.feature_) return
                const deltaX = evt.coordinate[0] - this.coordinate_[0]
                const deltaY = evt.coordinate[1] - this.coordinate_[1]

                const geometry = this.feature_?.getGeometry()
                geometry?.translate(deltaX, deltaY)
                this.coordinate_[0] = evt.coordinate[0]
                this.coordinate_[1] = evt.coordinate[1]
            },
            // 抬起事件
            handleUpEvent: (evt: MapBrowserEvent<any>) => {
                if (this.feature_) {
                    const geometry = this.feature_?.getGeometry()
                    const featureCoordinate = (geometry as any)?.getCoordinates()?.[0]
                    if (this.hasInImgViewArea_ && featureCoordinate) {
                        const isNeedModify = featureCoordinate.some(
                            (coordinate: any) => !this.hasInImgViewArea_?.(coordinate)
                        )
                        if (isNeedModify && this.oldCoordinate_) {
                            const deltaX = this.oldCoordinate_[0] - evt.coordinate[0]
                            const deltaY = this.oldCoordinate_[1] - evt.coordinate[1]
                            geometry?.translate(deltaX, deltaY)
                        }
                    }
                }
                this.oldCoordinate_ = null
                this.coordinate_ = null
                this.feature_ = null
                return false
            }
        })
        this.hasInImgViewArea_ = hasInImgViewArea
    }
}
