import { _decorator, Component, Node, Vec3 } from 'cc';

const { ccclass, property } = _decorator;

/**
 * CameraFollow - 摄像机平滑跟随目标节点
 */
@ccclass('CameraFollow')
export class CameraFollow extends Component {

    @property
    smoothSpeed: number = 5.0;

    @property
    offsetZ: number = -10;

    private target: Node | null = null;
    private offset: Vec3 = new Vec3(0, 0, 0);

    setTarget(targetNode: Node): void {
        this.target = targetNode;
    }

    lateUpdate(dt: number): void {
        if (!this.target) return;

        const targetPos = this.target.worldPosition;
        const desiredPos = new Vec3(targetPos.x, targetPos.y, this.offsetZ);

        const currentPos = this.node.worldPosition;
        const lerpFactor = 1 - Math.exp(-this.smoothSpeed * dt);

        const newPos = new Vec3(
            currentPos.x + (desiredPos.x - currentPos.x) * lerpFactor,
            currentPos.y + (desiredPos.y - currentPos.y) * lerpFactor,
            this.offsetZ,
        );

        this.node.setWorldPosition(newPos);
    }
}
