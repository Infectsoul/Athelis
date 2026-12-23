(function(){
const int=v=>v|0,uint=v=>v>>>0;
class ClipVertex {
  v = new b2Vec2();
  id = new b2ContactID();
}
class Features {
  _referenceEdge = 0;
  _incidentEdge = 0;
  _incidentVertex = 0;
  _flip = 0;
  _m_id = null;
  set referenceEdge(value) {value = int(value);
		this._referenceEdge = value;
		this._m_id._key = (this._m_id._key & 0xffffff00) | (this._referenceEdge & 0x000000ff);
	}
  get referenceEdge() {
		return this._referenceEdge;
	}
  set incidentEdge(value) {value = int(value);
		this._incidentEdge = value;
		this._m_id._key = (this._m_id._key & 0xffff00ff) | ((this._incidentEdge << 8) & 0x0000ff00);
	}
  get incidentEdge() {
		return this._incidentEdge;
	}
  set incidentVertex(value) {value = int(value);
		this._incidentVertex = value;
		this._m_id._key = (this._m_id._key & 0xff00ffff) | ((this._incidentVertex << 16) & 0x00ff0000);
	}
  get incidentVertex() {
		return this._incidentVertex;
	}
  set flip(value) {value = int(value);
		this._flip = value;
		this._m_id._key = (this._m_id._key & 0x00ffffff) | ((this._flip << 24) & 0xff000000);
	}
  get flip() {
		return this._flip;
	}
}
class b2AABB {
  lowerBound = new b2Vec2();
  upperBound = new b2Vec2();
  IsValid() {
		
		var dX = this.upperBound.x - this.lowerBound.x;
		var dY = this.upperBound.y - this.lowerBound.y;
		var valid = dX >= 0.0 && dY >= 0.0;
		valid = valid && this.lowerBound.IsValid() && this.upperBound.IsValid();
		return valid;
	}
}
class b2Body {
  gsx = 1;
  gsy = 1;
  ovx = NaN;
  ovy = NaN;
  mxx = NaN;
  mxy = NaN;
  m_flags = 0;
  m_type = 0;
  m_xf = new b2XForm();
  m_sweep = new b2Sweep();
  m_linearVelocity = new b2Vec2();
  m_angularVelocity = NaN;
  m_force = new b2Vec2();
  m_torque = NaN;
  m_world = null;
  m_prev = null;
  m_next = null;
  m_shapeList = null;
  m_shapeCount = 0;
  m_jointList = null;
  m_contactList = null;
  m_mass = NaN;
  m_invMass = NaN;
  m_I = NaN;
  m_invI = NaN;
  m_linearDamping = NaN;
  m_angularDamping = NaN;
  m_sleepTime = NaN;
  m_userData = undefined;
  CreateShape(def) {
		
		if (this.m_world.m_lock == true)
		{
			return null;
		}
		
		var s = b2Shape.Create(def, this.m_world.m_blockAllocator);
		
		s.m_next = this.m_shapeList;
		this.m_shapeList = s;
		++this.m_shapeCount;
		
		s.m_body = this;
		
		
		s.CreateProxy(this.m_world.m_broadPhase, this.m_xf);
		
		
		s.UpdateSweepRadius(this.m_sweep.localCenter);
		
		return s;
	}
  DestroyShape(s) {
		
		if (this.m_world.m_lock == true)
		{
			return;
		}
		
		
		s.DestroyProxy(this.m_world.m_broadPhase);
		
		
		
		var node = this.m_shapeList;
		var ppS = null; 
		var found = false;
		while (node != null)
		{
			if (node == s)
			{
				if (ppS)
					ppS.m_next = s.m_next;
				else
					this.m_shapeList = s.m_next;
				
				found = true;
				break;
			}
			
			ppS = node;
			node = node.m_next;
		}
		
		
		
		
		s.m_body = null;
		s.m_next = null;
		
		--this.m_shapeCount;
		
		b2Shape.Destroy(s, this.m_world.m_blockAllocator);
	}
  SetMass(massData) {
		var s = null;
		
		
		if (this.m_world.m_lock == true)
		{
			return;
		}
		
		this.m_invMass = 0.0;
		this.m_I = 0.0;
		this.m_invI = 0.0;
		
		this.m_mass = massData.mass;
		
		if (this.m_mass > 0.0)
		{
			this.m_invMass = 1.0 / this.m_mass;
		}
		
		if ((this.m_flags & b2Body.e_fixedRotationFlag) == 0)
		{
			this.m_I = massData.I;
		}
		
		if (this.m_I > 0.0)
		{
			this.m_invI = 1.0 / this.m_I;
		}
		
		
		this.m_sweep.localCenter.SetV(massData.center);
		
		
		var tMat = this.m_xf.R;
		var tVec = this.m_sweep.localCenter;
		
		this.m_sweep.c.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		
		this.m_sweep.c.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		this.m_sweep.c.x += this.m_xf.position.x;
		this.m_sweep.c.y += this.m_xf.position.y;
		
		this.m_sweep.c0.SetV(this.m_sweep.c);
		
		
		for (s = this.m_shapeList; s; s = s.m_next)
		{
			s.UpdateSweepRadius(this.m_sweep.localCenter);
		}

		var oldType = int(this.m_type);
		if (this.m_invMass == 0.0 && this.m_invI == 0.0)
		{
			this.m_type = b2Body.e_staticType;
		}
		else
		{
			this.m_type = b2Body.e_dynamicType;
		}
	
		
		if (oldType != this.m_type)
		{
			for (s = this.m_shapeList; s; s = s.m_next)
			{
				s.RefilterProxy(this.m_world.m_broadPhase, this.m_xf);
			}
		}
	}
  SetMassFromShapes() {
		
		var s = null;
		
		
		if (this.m_world.m_lock == true)
		{
			return;
		}
		
		
		this.m_mass = 0.0;
		this.m_invMass = 0.0;
		this.m_I = 0.0;
		this.m_invI = 0.0;
		
		
		var centerX = 0.0;
		var centerY = 0.0;
		var massData = b2Body.s_massData;
		for (s = this.m_shapeList; s; s = s.m_next)
		{
			s.ComputeMass(massData);
			this.m_mass += massData.mass;
			
			centerX += massData.mass * massData.center.x;
			centerY += massData.mass * massData.center.y;
			this.m_I += massData.I;
		}
		
		
		if (this.m_mass > 0.0)
		{
			this.m_invMass = 1.0 / this.m_mass;
			centerX *= this.m_invMass;
			centerY *= this.m_invMass;
		}
		
		if (this.m_I > 0.0 && (this.m_flags & b2Body.e_fixedRotationFlag) == 0)
		{
			
			
			this.m_I -= this.m_mass * (centerX * centerX + centerY * centerY);
			
			this.m_invI = 1.0 / this.m_I;
		}
		else
		{
			this.m_I = 0.0;
			this.m_invI = 0.0;
		}
		
		
		this.m_sweep.localCenter.Set(centerX, centerY);
		
		
		var tMat = this.m_xf.R;
		var tVec = this.m_sweep.localCenter;
		
		this.m_sweep.c.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		
		this.m_sweep.c.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		this.m_sweep.c.x += this.m_xf.position.x;
		this.m_sweep.c.y += this.m_xf.position.y;
		
		this.m_sweep.c0.SetV(this.m_sweep.c);
		
		
		for (s = this.m_shapeList; s; s = s.m_next)
		{
			s.UpdateSweepRadius(this.m_sweep.localCenter);
		}
		
		var oldType = int(this.m_type);
		if (this.m_invMass == 0.0 && this.m_invI == 0.0)
		{
			this.m_type = b2Body.e_staticType;
		}
		else
		{
			this.m_type = b2Body.e_dynamicType;
		}
		
		
		if (oldType != this.m_type)
		{
			for (s = this.m_shapeList; s; s = s.m_next)
			{
				s.RefilterProxy(this.m_world.m_broadPhase, this.m_xf);
			}
		}
	}
  SetXForm(position, angle) {
		
		var s = null;
		
		
		if (this.m_world.m_lock == true)
		{
			return true;
		}
		
		if (this.IsFrozen())
		{
			return false;
		}
		
		this.m_xf.R.Set(angle);
		this.m_xf.position.SetV(position);
		
		
		
		var tMat = this.m_xf.R;
		var tVec = this.m_sweep.localCenter;
		
		this.m_sweep.c.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		
		this.m_sweep.c.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		this.m_sweep.c.x += this.m_xf.position.x;
		this.m_sweep.c.y += this.m_xf.position.y;
		
		this.m_sweep.c0.SetV(this.m_sweep.c);
		
		this.m_sweep.a0 = this.m_sweep.a = angle;
		
		var freeze = false;
		for (s = this.m_shapeList; s; s = s.m_next)
		{
			var inRange = s.Synchronize(this.m_world.m_broadPhase, this.m_xf, this.m_xf);
			
			if (inRange == false)
			{
				freeze = true;
				break;
			}
		}
		
		if (freeze == true)
		{
			this.m_flags |= b2Body.e_frozenFlag;
			this.m_linearVelocity.SetZero();
			this.m_angularVelocity = 0.0;
			for (s = this.m_shapeList; s; s = s.m_next)
			{
				s.DestroyProxy(this.m_world.m_broadPhase);
			}
			
			
			return false;
		}
		
		
		this.m_world.m_broadPhase.Commit();
		return true;
		
	}
  GetXForm() {
		return this.m_xf;
	}
  GetPosition() {
		return this.m_xf.position;
	}
  GetAngle() {
		return this.m_sweep.a;
	}
  GetWorldCenter() {
		return this.m_sweep.c;
	}
  GetLocalCenter() {
		return this.m_sweep.localCenter;
	}
  SetLinearVelocity(v) {
		this.m_linearVelocity.SetV(v);
	}
  GetLinearVelocity() {
		return this.m_linearVelocity;
	}
  SetAngularVelocity(omega) {
		this.m_angularVelocity = omega;
	}
  GetAngularVelocity() {
		return this.m_angularVelocity;
	}
  ApplyForce(force, point) {
		if (this.IsSleeping())
		{
			this.WakeUp();
		}
		
		this.m_force.x += force.x;
		this.m_force.y += force.y;
		
		this.m_torque += ((point.x - this.m_sweep.c.x) * force.y - (point.y - this.m_sweep.c.y) * force.x);
	}
  ApplyTorque(torque) {
		if (this.IsSleeping())
		{
			this.WakeUp();
		}
		this.m_torque += torque;
	}
  ApplyImpulse(impulse, point) {
		if (this.IsSleeping())
		{
			this.WakeUp();
		}
		
		this.m_linearVelocity.x += this.m_invMass * impulse.x;
		this.m_linearVelocity.y += this.m_invMass * impulse.y;
		
		this.m_angularVelocity += this.m_invI * ((point.x - this.m_sweep.c.x) * impulse.y - (point.y - this.m_sweep.c.y) * impulse.x);
	}
  GetMass() {
		return this.m_mass;
	}
  GetInertia() {
		return this.m_I;
	}
  GetWorldPoint(localPoint) {
		
		var A = this.m_xf.R;
		var u = new b2Vec2(A.col1.x * localPoint.x + A.col2.x * localPoint.y, 
								  A.col1.y * localPoint.x + A.col2.y * localPoint.y);
		u.x += this.m_xf.position.x;
		u.y += this.m_xf.position.y;
		return u;
	}
  GetWorldVector(localVector) {
		return b2Math.b2MulMV(this.m_xf.R, localVector);
	}
  GetLocalPoint(worldPoint) {
		return b2Math.b2MulXT(this.m_xf, worldPoint);
	}
  GetLocalVector(worldVector) {
		return b2Math.b2MulTMV(this.m_xf.R, worldVector);
	}
  GetLinearVelocityFromWorldPoint(worldPoint) {
		
		return new b2Vec2(this.m_linearVelocity.x -         this.m_angularVelocity * (worldPoint.y - this.m_sweep.c.y), 
		                  this.m_linearVelocity.y +         this.m_angularVelocity * (worldPoint.x - this.m_sweep.c.x));
	}
  GetLinearVelocityFromLocalPoint(localPoint) {
		
		var A = this.m_xf.R;
		var worldPoint = new b2Vec2(A.col1.x * localPoint.x + A.col2.x * localPoint.y, 
								  A.col1.y * localPoint.x + A.col2.y * localPoint.y);
		worldPoint.x += this.m_xf.position.x;
		worldPoint.y += this.m_xf.position.y;
		return new b2Vec2(this.m_linearVelocity.x -         this.m_angularVelocity * (worldPoint.y - this.m_sweep.c.y), 
		                  this.m_linearVelocity.y +         this.m_angularVelocity * (worldPoint.x - this.m_sweep.c.x));
	}
  IsBullet() {
		return (this.m_flags & b2Body.e_bulletFlag) == b2Body.e_bulletFlag;
	}
  SetBullet(flag) {
		if (flag)
		{
			this.m_flags |= b2Body.e_bulletFlag;
		}
		else
		{
			this.m_flags &= ~b2Body.e_bulletFlag;
		}
	}
  IsStatic() {
		return this.m_type == b2Body.e_staticType;
	}
  IsDynamic() {
		return this.m_type == b2Body.e_dynamicType;
	}
  IsFrozen() {
		return (this.m_flags & b2Body.e_frozenFlag) == b2Body.e_frozenFlag;
	}
  IsSleeping() {
		return (this.m_flags & b2Body.e_sleepFlag) == b2Body.e_sleepFlag;
	}
  AllowSleeping(flag) {
		if (flag)
		{
			this.m_flags |= b2Body.e_allowSleepFlag;
		}
		else
		{
			this.m_flags &= ~b2Body.e_allowSleepFlag;
			this.WakeUp();
		}
	}
  WakeUp() {
		this.m_flags &= ~b2Body.e_sleepFlag;
		this.m_sleepTime = 0.0;
	}
  PutToSleep() {
		this.m_flags |= b2Body.e_sleepFlag;
		this.m_sleepTime = 0.0;
		this.m_linearVelocity.SetZero();
		this.m_angularVelocity = 0.0;
		this.m_force.SetZero();
		this.m_torque = 0.0;
	}
  GetShapeList() {
		return this.m_shapeList;
	}
  GetJointList() {
		return this.m_jointList;
	}
  GetNext() {
		return this.m_next;
	}
  GetUserData() {
		return this.m_userData;
	}
  SetUserData(data) {
		this.m_userData = data;
	}
  GetWorld() {
		return this.m_world;
	}
  constructor(bd, world) {
		
		
		this.m_flags = 0;
		
		if (bd.isBullet)
		{
			this.m_flags |= b2Body.e_bulletFlag;
		}
		if (bd.fixedRotation)
		{
			this.m_flags |= b2Body.e_fixedRotationFlag;
		}
		if (bd.allowSleep)
		{
			this.m_flags |= b2Body.e_allowSleepFlag;
		}
		if (bd.isSleeping)
		{
			this.m_flags |= b2Body.e_sleepFlag;
		}
		
		this.m_world = world;
		
		this.m_xf.position.SetV(bd.position);
		this.m_xf.R.Set(bd.angle);
		
		this.m_sweep.localCenter.SetV(bd.massData.center);
		this.m_sweep.t0 = 1.0;
		this.m_sweep.a0 = this.m_sweep.a = bd.angle;
		
		
		
		var tMat = this.m_xf.R;
		var tVec = this.m_sweep.localCenter;
		
		this.m_sweep.c.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		
		this.m_sweep.c.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		this.m_sweep.c.x += this.m_xf.position.x;
		this.m_sweep.c.y += this.m_xf.position.y;
		
		this.m_sweep.c0.SetV(this.m_sweep.c);
		
		this.m_jointList = null;
		this.m_contactList = null;
		this.m_prev = null;
		this.m_next = null;
		
		this.m_linearDamping = bd.linearDamping;
		this.m_angularDamping = bd.angularDamping;
		
		this.m_force.Set(0.0, 0.0);
		this.m_torque = 0.0;
		
		this.m_linearVelocity.SetZero();
		this.m_angularVelocity = 0.0;
		
		this.m_sleepTime = 0.0;
		
		this.m_invMass = 0.0;
		this.m_I = 0.0;
		this.m_invI = 0.0;
		
		this.m_mass = bd.massData.mass;
		
		if (this.m_mass > 0.0)
		{
			this.m_invMass = 1.0 / this.m_mass;
		}
		
		if ((this.m_flags & b2Body.e_fixedRotationFlag) == 0)
		{
			this.m_I = bd.massData.I;
		}
		
		if (this.m_I > 0.0)
		{
			this.m_invI = 1.0 / this.m_I;
		}
		
		if (this.m_invMass == 0.0 && this.m_invI == 0.0)
		{
			this.m_type = b2Body.e_staticType;
		}
		else
		{
			this.m_type = b2Body.e_dynamicType;
		}
	
		this.m_userData = bd.userData;
		
		this.m_shapeList = null;
		this.m_shapeCount = 0;
	}
  SynchronizeShapes() {
		
		var xf1 = b2Body.s_xf1;
		xf1.R.Set(this.m_sweep.a0);
		
		var tMat = xf1.R;
		var tVec = this.m_sweep.localCenter;
		xf1.position.x = this.m_sweep.c0.x - (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		xf1.position.y = this.m_sweep.c0.y - (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		var s = null;
		
		var inRange = true;
		for (s = this.m_shapeList; s; s = s.m_next)
		{
			inRange = s.Synchronize(this.m_world.m_broadPhase, xf1, this.m_xf);
			if (inRange == false)
			{
				break;
			}
		}
		
		if (inRange == false)
		{
			this.m_flags |= b2Body.e_frozenFlag;
			this.m_linearVelocity.SetZero();
			this.m_angularVelocity = 0.0;
			for (s = this.m_shapeList; s; s = s.m_next)
			{
				s.DestroyProxy(this.m_world.m_broadPhase);
			}
			
			
			return false;
		}
		
		
		return true;
		
	}
  SynchronizeTransform() {
		this.m_xf.R.Set(this.m_sweep.a);
		
		var tMat = this.m_xf.R;
		var tVec = this.m_sweep.localCenter;
		this.m_xf.position.x = this.m_sweep.c.x - (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		this.m_xf.position.y = this.m_sweep.c.y - (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
	}
  IsConnected(other) {
		for (var jn = this.m_jointList; jn; jn = jn.next)
		{
			if (jn.other == other)
				return jn.joint.m_collideConnected == false;
		}
		
		return false;
	}
  Advance(t) {
		
		this.m_sweep.Advance(t);
		this.m_sweep.c.SetV(this.m_sweep.c0);
		this.m_sweep.a = this.m_sweep.a0;
		this.SynchronizeTransform();
	}
}
class b2BodyDef {
  massData = new b2MassData();
  userData = undefined;
  position = new b2Vec2();
  angle = NaN;
  linearDamping = NaN;
  angularDamping = NaN;
  allowSleep = false;
  isSleeping = false;
  fixedRotation = false;
  isBullet = false;
  constructor() {
		this.massData.center.SetZero();
		this.massData.mass = 0.0;
		this.massData.I = 0.0;
		this.userData = null;
		this.position.Set(0.0, 0.0);
		this.angle = 0.0;
		this.linearDamping = 0.0;
		this.angularDamping = 0.0;
		this.allowSleep = true;
		this.isSleeping = false;
		this.fixedRotation = false;
		this.isBullet = false;
	}
}
class b2Bound {
  value = 0;
  proxyId = 0;
  stabbingCount = 0;
  IsLower() { return (this.value & 1) == 0; }
  IsUpper() { return (this.value & 1) == 1; }
  Swap(b) {
		var tempValue = uint(this.value);
		var tempProxyId = uint(this.proxyId);
		var tempStabbingCount = uint(this.stabbingCount);
		
		this.value = b.value;
		this.proxyId = b.proxyId;
		this.stabbingCount = b.stabbingCount;
		
		b.value = tempValue;
		b.proxyId = tempProxyId;
		b.stabbingCount = tempStabbingCount;
	}
}
class b2BoundValues {
  lowerValues = [0,0];
  upperValues = [0,0];
}
class b2BoundaryListener {
  Violation(body) {}
}
class b2BroadPhase {
  m_pairManager = new b2PairManager();
  m_proxyPool = new Array(b2Settings.b2_maxPairs);
  m_freeProxy = 0;
  m_bounds = new Array(2*b2Settings.b2_maxProxies);
  m_queryResults = new Array(b2Settings.b2_maxProxies);
  m_queryResultCount = 0;
  m_worldAABB = null;
  m_quantizationFactor = new b2Vec2();
  m_proxyCount = 0;
  m_timeStamp = 0;
  constructor(worldAABB, callback) {
		
		var i = 0;
		
		this.m_pairManager.Initialize(this, callback);
		
		this.m_worldAABB = worldAABB;
		
		this.m_proxyCount = 0;
		
		
		for (i = 0; i < b2Settings.b2_maxProxies; i++){
			this.m_queryResults[i] = 0;
		}
		
		
		this.m_bounds = new Array(2);
		for (i = 0; i < 2; i++){
			this.m_bounds[i] = new Array(2*b2Settings.b2_maxProxies);
			for (var j = int(0); j < 2*b2Settings.b2_maxProxies; j++){
				this.m_bounds[i][j] = new b2Bound();
			}
		}
		
		
		var dX = worldAABB.upperBound.x - worldAABB.lowerBound.x;;
		var dY = worldAABB.upperBound.y - worldAABB.lowerBound.y;
		
		this.m_quantizationFactor.x = b2Settings.USHRT_MAX / dX;
		this.m_quantizationFactor.y = b2Settings.USHRT_MAX / dY;
		
		var tProxy = null;
		for (i = 0; i < b2Settings.b2_maxProxies - 1; ++i)
		{
			tProxy = new b2Proxy();
			this.m_proxyPool[i] = tProxy;
			tProxy.SetNext(i + 1);
			tProxy.timeStamp = 0;
			tProxy.overlapCount = b2BroadPhase.b2_invalid;
			tProxy.userData = null;
		}
		tProxy = new b2Proxy();
		this.m_proxyPool[int(b2Settings.b2_maxProxies-1)] = tProxy;
		tProxy.SetNext(b2Pair.b2_nullProxy);
		tProxy.timeStamp = 0;
		tProxy.overlapCount = b2BroadPhase.b2_invalid;
		tProxy.userData = null;
		this.m_freeProxy = 0;
		
		this.m_timeStamp = 1;
		this.m_queryResultCount = 0;
	}
  InRange(aabb) {
		
		var dX = NaN;
		var dY = NaN;
		var d2X = NaN;
		var d2Y = NaN;
		
		dX = aabb.lowerBound.x;
		dY = aabb.lowerBound.y;
		dX -= this.m_worldAABB.upperBound.x;
		dY -= this.m_worldAABB.upperBound.y;
		
		d2X = this.m_worldAABB.lowerBound.x;
		d2Y = this.m_worldAABB.lowerBound.y;
		d2X -= aabb.upperBound.x;
		d2Y -= aabb.upperBound.y;
		
		dX = b2Math.b2Max(dX, d2X);
		dY = b2Math.b2Max(dY, d2Y);
		
		return b2Math.b2Max(dX, dY) < 0.0;
	}
  GetProxy(proxyId) {proxyId = int(proxyId);
		var proxy = this.m_proxyPool[proxyId];
		if (proxyId == b2Pair.b2_nullProxy || proxy.IsValid() == false)
		{
			return null;
		}
		
		return proxy;
	}
  CreateProxy(aabb, userData) {
		var index = 0;
		var proxy = null;
		
		
		
		
		var proxyId = uint(this.m_freeProxy);
		proxy = this.m_proxyPool[ proxyId ];
		this.m_freeProxy = proxy.GetNext();
		
		proxy.overlapCount = 0;
		proxy.userData = userData;
		
		var boundCount = uint(2 * this.m_proxyCount);
		
		var lowerValues = new Array();
		var upperValues = new Array();
		this.ComputeBounds(lowerValues, upperValues, aabb);
		
		for (var axis = int(0); axis < 2; ++axis)
		{
			var bounds = this.m_bounds[axis];
			var lowerIndex = 0;
			var upperIndex = 0;
			var lowerIndexOut = [lowerIndex];
			var upperIndexOut = [upperIndex];
			this.Query(lowerIndexOut, upperIndexOut, lowerValues[axis], upperValues[axis], bounds, boundCount, axis);
			lowerIndex = lowerIndexOut[0];
			upperIndex = upperIndexOut[0];
			
			
			
			var tArr = new Array();
			var j = 0;
			var tEnd = int(boundCount - upperIndex)
			var tBound1 = null;
			var tBound2 = null;
			var tBoundAS3 = null;
			
			for (j = 0; j < tEnd; j++){
				tArr[j] = new b2Bound();
				tBound1 = tArr[j];
				tBound2 = bounds[int(upperIndex+j)];
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			tEnd = tArr.length;
			var tIndex = int(upperIndex+2);
			for (j = 0; j < tEnd; j++){
				
				tBound2 = tArr[j];
				tBound1 = bounds[int(tIndex+j)]
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			
			tArr = new Array();
			tEnd = upperIndex - lowerIndex;
			for (j = 0; j < tEnd; j++){
				tArr[j] = new b2Bound();
				tBound1 = tArr[j];
				tBound2 = bounds[int(lowerIndex+j)];
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			tEnd = tArr.length;
			tIndex = lowerIndex+1;
			for (j = 0; j < tEnd; j++){
				
				tBound2 = tArr[j];
				tBound1 = bounds[int(tIndex+j)]
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			
			++upperIndex;
			
			
			tBound1 = bounds[lowerIndex];
			tBound2 = bounds[upperIndex];
			tBound1.value = lowerValues[axis];
			tBound1.proxyId = proxyId;
			tBound2.value = upperValues[axis];
			tBound2.proxyId = proxyId;
			
			tBoundAS3 = bounds[int(lowerIndex-1)];
			tBound1.stabbingCount = lowerIndex == 0 ? 0 : tBoundAS3.stabbingCount;
			tBoundAS3 = bounds[int(upperIndex-1)];
			tBound2.stabbingCount = tBoundAS3.stabbingCount;
			
			
			for (index = lowerIndex; index < upperIndex; ++index)
			{
				tBoundAS3 = bounds[index];
				tBoundAS3.stabbingCount++;
			}
			
			
			for (index = lowerIndex; index < boundCount + 2; ++index)
			{
				tBound1 = bounds[index];
				var proxy2 = this.m_proxyPool[ tBound1.proxyId ];
				if (tBound1.IsLower())
				{
					proxy2.lowerBounds[axis] = index;
				}
				else
				{
					proxy2.upperBounds[axis] = index;
				}
			}
		}
		
		++this.m_proxyCount;
		
		
		
		for (var i = int(0); i < this.m_queryResultCount; ++i)
		{
			
			
			
			this.m_pairManager.AddBufferedPair(proxyId, this.m_queryResults[i]);
		}
		
		this.m_pairManager.Commit();
		
		
		this.m_queryResultCount = 0;
		this.IncrementTimeStamp();
		
		return proxyId;
	}
  DestroyProxy(proxyId) {proxyId = uint(proxyId);
		var tBound1 = null;
		var tBound2 = null;
		
		
		
		var proxy = this.m_proxyPool[ proxyId ];
		
		
		var boundCount = int(2 * this.m_proxyCount);
		
		for (var axis = int(0); axis < 2; ++axis)
		{
			var bounds = this.m_bounds[axis];
			
			var lowerIndex = uint(proxy.lowerBounds[axis]);
			var upperIndex = uint(proxy.upperBounds[axis]);
			tBound1 = bounds[lowerIndex];
			var lowerValue = uint(tBound1.value);
			tBound2 = bounds[upperIndex];
			var upperValue = uint(tBound2.value);
			
			
			
			var tArr = new Array();
			var j = 0;
			var tEnd = int(upperIndex - lowerIndex - 1);
			
			for (j = 0; j < tEnd; j++){
				tArr[j] = new b2Bound();
				tBound1 = tArr[j];
				tBound2 = bounds[int(lowerIndex+1+j)];
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			tEnd = tArr.length;
			var tIndex = int(lowerIndex);
			for (j = 0; j < tEnd; j++){
				
				tBound2 = tArr[j];
				tBound1 = bounds[int(tIndex+j)]
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			
			tArr = new Array();
			tEnd = boundCount - upperIndex - 1;
			for (j = 0; j < tEnd; j++){
				tArr[j] = new b2Bound();
				tBound1 = tArr[j];
				tBound2 = bounds[int(upperIndex+1+j)];
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			tEnd = tArr.length;
			tIndex = upperIndex-1;
			for (j = 0; j < tEnd; j++){
				
				tBound2 = tArr[j];
				tBound1 = bounds[int(tIndex+j)]
				tBound1.value = tBound2.value;
				tBound1.proxyId = tBound2.proxyId;
				tBound1.stabbingCount = tBound2.stabbingCount;
			}
			
			
			tEnd = boundCount - 2;
			for (var index = uint(lowerIndex); index < tEnd; ++index)
			{
				tBound1 = bounds[index];
				var proxy2 = this.m_proxyPool[ tBound1.proxyId ];
				if (tBound1.IsLower())
				{
					proxy2.lowerBounds[axis] = index;
				}
				else
				{
					proxy2.upperBounds[axis] = index;
				}
			}
			
			
			tEnd = upperIndex - 1;
			for (var index2 = int(lowerIndex); index2 < tEnd; ++index2)
			{
				tBound1 = bounds[index2];
				tBound1.stabbingCount--;
			}
			
			
			
			this.Query([0], [0], lowerValue, upperValue, bounds, boundCount - 2, axis);
		}
		
		
		
		for (var i = int(0); i < this.m_queryResultCount; ++i)
		{
			
			
			this.m_pairManager.RemoveBufferedPair(proxyId, this.m_queryResults[i]);
		}
		
		this.m_pairManager.Commit();
		
		
		this.m_queryResultCount = 0;
		this.IncrementTimeStamp();
		
		
		proxy.userData = null;
		proxy.overlapCount = b2BroadPhase.b2_invalid;
		proxy.lowerBounds[0] = b2BroadPhase.b2_invalid;
		proxy.lowerBounds[1] = b2BroadPhase.b2_invalid;
		proxy.upperBounds[0] = b2BroadPhase.b2_invalid;
		proxy.upperBounds[1] = b2BroadPhase.b2_invalid;
		
		proxy.SetNext(this.m_freeProxy);
		this.m_freeProxy = proxyId;
		--this.m_proxyCount;
	}
  MoveProxy(proxyId, aabb) {proxyId = uint(proxyId);
		var as3arr = null;
		var as3int = 0;
		
		var axis = 0;
		var index = 0;
		var bound = null;
		var prevBound = null;
		var nextBound = null;
		var nextProxyId = 0;
		var nextProxy = null;
		
		if (proxyId == b2Pair.b2_nullProxy || b2Settings.b2_maxProxies <= proxyId)
		{
			
			return;
		}
		
		if (aabb.IsValid() == false)
		{
			
			return;
		}
		
		var boundCount = uint(2 * this.m_proxyCount);
		
		var proxy = this.m_proxyPool[ proxyId ];
		
		var newValues = new b2BoundValues();
		this.ComputeBounds(newValues.lowerValues, newValues.upperValues, aabb);
		
		
		var oldValues = new b2BoundValues();
		for (axis = 0; axis < 2; ++axis)
		{
			bound = this.m_bounds[axis][proxy.lowerBounds[axis]];
			oldValues.lowerValues[axis] = bound.value;
			bound = this.m_bounds[axis][proxy.upperBounds[axis]];
			oldValues.upperValues[axis] = bound.value;
		}
		
		for (axis = 0; axis < 2; ++axis)
		{
			var bounds = this.m_bounds[axis];
			
			var lowerIndex = uint(proxy.lowerBounds[axis]);
			var upperIndex = uint(proxy.upperBounds[axis]);
			
			var lowerValue = uint(newValues.lowerValues[axis]);
			var upperValue = uint(newValues.upperValues[axis]);
			
			bound = bounds[lowerIndex];
			var deltaLower = int(lowerValue - bound.value);
			bound.value = lowerValue;
			
			bound = bounds[upperIndex];
			var deltaUpper = int(upperValue - bound.value);
			bound.value = upperValue;
			
			
			
			
			
			
			if (deltaLower < 0)
			{
				index = lowerIndex;
				while (index > 0 && lowerValue < (bounds[int(index-1)]).value)
				{
					bound = bounds[index];
					prevBound = bounds[int(index - 1)];
					
					var prevProxyId = uint(prevBound.proxyId);
					var prevProxy = this.m_proxyPool[ prevBound.proxyId ];
					
					prevBound.stabbingCount++;
					
					if (prevBound.IsUpper() == true)
					{
						if (this.TestOverlap(newValues, prevProxy))
						{
							this.m_pairManager.AddBufferedPair(proxyId, prevProxyId);
						}
						
						
						as3arr = prevProxy.upperBounds;
						as3int = as3arr[axis];
						as3int++;
						as3arr[axis] = as3int;
						
						bound.stabbingCount++;
					}
					else
					{
						
						as3arr = prevProxy.lowerBounds;
						as3int = as3arr[axis];
						as3int++;
						as3arr[axis] = as3int;
						
						bound.stabbingCount--;
					}
					
					
					as3arr = proxy.lowerBounds;
					as3int = as3arr[axis];
					as3int--;
					as3arr[axis] = as3int;
					
					
					
					
					
					bound.Swap(prevBound);
					
					--index;
				}
			}
			
			
			if (deltaUpper > 0)
			{
				index = upperIndex;
				while (index < boundCount-1 && (bounds[int(index+1)]).value <= upperValue)
				{
					bound = bounds[ index ];
					nextBound = bounds[ int(index + 1) ];
					nextProxyId = nextBound.proxyId;
					nextProxy = this.m_proxyPool[ nextProxyId ];
					
					nextBound.stabbingCount++;
					
					if (nextBound.IsLower() == true)
					{
						if (this.TestOverlap(newValues, nextProxy))
						{
							this.m_pairManager.AddBufferedPair(proxyId, nextProxyId);
						}
						
						
						as3arr = nextProxy.lowerBounds;
						as3int = as3arr[axis];
						as3int--;
						as3arr[axis] = as3int;
						
						bound.stabbingCount++;
					}
					else
					{
						
						as3arr = nextProxy.upperBounds;
						as3int = as3arr[axis];
						as3int--;
						as3arr[axis] = as3int;
						
						bound.stabbingCount--;
					}
					
					
					as3arr = proxy.upperBounds;
					as3int = as3arr[axis];
					as3int++;
					as3arr[axis] = as3int;
					
					
					
					
					
					bound.Swap(nextBound);
					
					index++;
				}
			}
			
			
			
			
			
			
			if (deltaLower > 0)
			{
				index = lowerIndex;
				while (index < boundCount-1 && (bounds[int(index+1)]).value <= lowerValue)
				{
					bound = bounds[ index ];
					nextBound = bounds[ int(index + 1) ];
					
					nextProxyId = nextBound.proxyId;
					nextProxy = this.m_proxyPool[ nextProxyId ];
					
					nextBound.stabbingCount--;
					
					if (nextBound.IsUpper())
					{
						if (this.TestOverlap(oldValues, nextProxy))
						{
							this.m_pairManager.RemoveBufferedPair(proxyId, nextProxyId);
						}
						
						
						as3arr = nextProxy.upperBounds;
						as3int = as3arr[axis];
						as3int--;
						as3arr[axis] = as3int;
						
						bound.stabbingCount--;
					}
					else
					{
						
						as3arr = nextProxy.lowerBounds;
						as3int = as3arr[axis];
						as3int--;
						as3arr[axis] = as3int;
						
						bound.stabbingCount++;
					}
					
					
					as3arr = proxy.lowerBounds;
					as3int = as3arr[axis];
					as3int++;
					as3arr[axis] = as3int;
					
					
					
					
					
					bound.Swap(nextBound);
					
					index++;
				}
			}
			
			
			if (deltaUpper < 0)
			{
				index = upperIndex;
				while (index > 0 && upperValue < (bounds[int(index-1)]).value)
				{
					bound = bounds[index];
					prevBound = bounds[int(index - 1)];
					
					prevProxyId = prevBound.proxyId;
					prevProxy = this.m_proxyPool[ prevProxyId ];
					
					prevBound.stabbingCount--;
					
					if (prevBound.IsLower() == true)
					{
						if (this.TestOverlap(oldValues, prevProxy))
						{
							this.m_pairManager.RemoveBufferedPair(proxyId, prevProxyId);
						}
						
						
						as3arr = prevProxy.lowerBounds;
						as3int = as3arr[axis];
						as3int++;
						as3arr[axis] = as3int;
						
						bound.stabbingCount--;
					}
					else
					{
						
						as3arr = prevProxy.upperBounds;
						as3int = as3arr[axis];
						as3int++;
						as3arr[axis] = as3int;
						
						bound.stabbingCount++;
					}
					
					
					as3arr = proxy.upperBounds;
					as3int = as3arr[axis];
					as3int--;
					as3arr[axis] = as3int;
					
					
					
					
					
					bound.Swap(prevBound);
					
					index--;
				}
			}
		}
	}
  Commit() {
		this.m_pairManager.Commit();
	}
  QueryAABB(aabb, userData, maxCount) {maxCount = int(maxCount);
		var lowerValues = new Array();
		var upperValues = new Array();
		this.ComputeBounds(lowerValues, upperValues, aabb);
		
		var lowerIndex = 0;
		var upperIndex = 0;
		var lowerIndexOut = [lowerIndex];
		var upperIndexOut = [upperIndex];
		this.Query(lowerIndexOut, upperIndexOut, lowerValues[0], upperValues[0], this.m_bounds[0], 2*this.m_proxyCount, 0);
		this.Query(lowerIndexOut, upperIndexOut, lowerValues[1], upperValues[1], this.m_bounds[1], 2*this.m_proxyCount, 1);
		
		
		
		var count = int(0);
		for (var i = int(0); i < this.m_queryResultCount && count < maxCount; ++i, ++count)
		{
			
			var proxy = this.m_proxyPool[ this.m_queryResults[i] ];
			
			userData[i] = proxy.userData;
		}
		
		
		this.m_queryResultCount = 0;
		this.IncrementTimeStamp();
		
		return count;
	}
  Validate() {
		var pair = null;
		var proxy1 = null;
		var proxy2 = null;
		var overlap = false;
		
		for (var axis = int(0); axis < 2; ++axis)
		{
			var bounds = this.m_bounds[axis];
			
			var boundCount = uint(2 * this.m_proxyCount);
			var stabbingCount = uint(0);
			
			for (var i = uint(0); i < boundCount; ++i)
			{
				var bound = bounds[i];
				
				
				
				
				if (bound.IsLower() == true)
				{
					
					stabbingCount++;
				}
				else
				{
					
					stabbingCount--;
				}
				
				
			}
		}
		
	}
  ComputeBounds(lowerValues, upperValues, aabb) {
		
		
		
		
		var minVertexX = aabb.lowerBound.x;
		var minVertexY = aabb.lowerBound.y;
		minVertexX = b2Math.b2Min(minVertexX, this.m_worldAABB.upperBound.x);
		minVertexY = b2Math.b2Min(minVertexY, this.m_worldAABB.upperBound.y);
		minVertexX = b2Math.b2Max(minVertexX, this.m_worldAABB.lowerBound.x);
		minVertexY = b2Math.b2Max(minVertexY, this.m_worldAABB.lowerBound.y);
		
		
		var maxVertexX = aabb.upperBound.x;
		var maxVertexY = aabb.upperBound.y;
		maxVertexX = b2Math.b2Min(maxVertexX, this.m_worldAABB.upperBound.x);
		maxVertexY = b2Math.b2Min(maxVertexY, this.m_worldAABB.upperBound.y);
		maxVertexX = b2Math.b2Max(maxVertexX, this.m_worldAABB.lowerBound.x);
		maxVertexY = b2Math.b2Max(maxVertexY, this.m_worldAABB.lowerBound.y);
		
		
		
		
		lowerValues[0] = uint(this.m_quantizationFactor.x * (minVertexX - this.m_worldAABB.lowerBound.x)) & (b2Settings.USHRT_MAX - 1);
		upperValues[0] = (uint(this.m_quantizationFactor.x * (maxVertexX - this.m_worldAABB.lowerBound.x))& 0x0000ffff) | 1;
		
		lowerValues[1] = uint(this.m_quantizationFactor.y * (minVertexY - this.m_worldAABB.lowerBound.y)) & (b2Settings.USHRT_MAX - 1);
		upperValues[1] = (uint(this.m_quantizationFactor.y * (maxVertexY - this.m_worldAABB.lowerBound.y))& 0x0000ffff) | 1;
	}
  TestOverlapValidate(p1, p2) {
		
		for (var axis = int(0); axis < 2; ++axis)
		{
			var bounds = this.m_bounds[axis];
			
			
			
			
			
			
			var bound1 = bounds[p1.lowerBounds[axis]];
			var bound2 = bounds[p2.upperBounds[axis]];
			if (bound1.value > bound2.value)
				return false;
			
			bound1 = bounds[p1.upperBounds[axis]];
			bound2 = bounds[p2.lowerBounds[axis]];
			if (bound1.value < bound2.value)
				return false;
		}
		
		return true;
	}
  TestOverlap(b, p) {
		for (var axis = int(0); axis < 2; ++axis)
		{
			var bounds = this.m_bounds[axis];
			
			
			
			
			var bound = bounds[p.upperBounds[axis]];
			if (b.lowerValues[axis] > bound.value)
				return false;
			
			bound = bounds[p.lowerBounds[axis]];
			if (b.upperValues[axis] < bound.value)
				return false;
		}
		
		return true;
	}
  Query(lowerQueryOut, upperQueryOut, lowerValue, upperValue, bounds, boundCount, axis) {lowerValue = uint(lowerValue);upperValue = uint(upperValue);boundCount = uint(boundCount);axis = int(axis);
		
		var lowerQuery = uint(b2BroadPhase.BinarySearch(bounds, boundCount, lowerValue));
		var upperQuery = uint(b2BroadPhase.BinarySearch(bounds, boundCount, upperValue));
		var bound = null;
		
		
		
		for (var j = uint(lowerQuery); j < upperQuery; ++j)
		{
			bound = bounds[j];
			if (bound.IsLower())
			{
				this.IncrementOverlapCount(bound.proxyId);
			}
		}
		
		
		
		if (lowerQuery > 0)
		{
			var i = int(lowerQuery - 1);
			bound = bounds[i];
			var s = int(bound.stabbingCount);
			
			
			while (s)
			{
				
				bound = bounds[i];
				if (bound.IsLower())
				{
					var proxy = this.m_proxyPool[ bound.proxyId ];
					if (lowerQuery <= proxy.upperBounds[axis])
					{
						this.IncrementOverlapCount(bound.proxyId);
						--s;
					}
				}
				--i;
			}
		}
		
		lowerQueryOut[0] = lowerQuery;
		upperQueryOut[0] = upperQuery;
	}
  IncrementOverlapCount(proxyId) {proxyId = uint(proxyId);
		var proxy = this.m_proxyPool[ proxyId ];
		if (proxy.timeStamp < this.m_timeStamp)
		{
			proxy.timeStamp = this.m_timeStamp;
			proxy.overlapCount = 1;
		}
		else
		{
			proxy.overlapCount = 2;
			
			this.m_queryResults[this.m_queryResultCount] = proxyId;
			++this.m_queryResultCount;
		}
	}
  IncrementTimeStamp() {
		if (this.m_timeStamp == b2Settings.USHRT_MAX)
		{
			for (var i = uint(0); i < b2Settings.b2_maxProxies; ++i)
			{
				(this.m_proxyPool[i]).timeStamp = 0;
			}
			this.m_timeStamp = 1;
		}
		else
		{
			++this.m_timeStamp;
		}
	}
  static BinarySearch(bounds, count, value) {count = int(count);value = uint(value);
		var low = int(0);
		var high = int(count - 1);
		while (low <= high)
		{
			var mid = int(((low + high) / 2));
			var bound = bounds[mid];
			if (bound.value > value)
			{
				high = mid - 1;
			}
			else if (bound.value < value)
			{
				low = mid + 1;
			}
			else
			{
				return uint(mid);
			}
		}
		
		return uint(low);
	}
}
class b2BufferedPair {
  proxyId1 = 0;
  proxyId2 = 0;
}
class b2Contact {
  m_flags = 0;
  m_prev = null;
  m_next = null;
  m_node1 = new b2ContactEdge();
  m_node2 = new b2ContactEdge();
  m_shape1 = null;
  m_shape2 = null;
  m_manifoldCount = 0;
  m_friction = NaN;
  m_restitution = NaN;
  m_toi = NaN;
  GetManifolds() {return null}
  GetManifoldCount() {
		return this.m_manifoldCount;
	}
  IsSolid() {
		return (this.m_flags & b2Contact.e_nonSolidFlag) == 0;
	}
  GetNext() {
		return this.m_next;
	}
  GetShape1() {
		return this.m_shape1;
	}
  GetShape2() {
		return this.m_shape2;
	}
  static AddType(createFcn, destroyFcn, type1, type2) {type1 = int(type1);type2 = int(type2);
		
		
		
		b2Contact.s_registers[type1][type2].createFcn = createFcn;
		b2Contact.s_registers[type1][type2].destroyFcn = destroyFcn;
		b2Contact.s_registers[type1][type2].primary = true;
		
		if (type1 != type2)
		{
			b2Contact.s_registers[type2][type1].createFcn = createFcn;
			b2Contact.s_registers[type2][type1].destroyFcn = destroyFcn;
			b2Contact.s_registers[type2][type1].primary = false;
		}
	}
  static InitializeRegisters() {
		b2Contact.s_registers = new Array(b2Shape.e_shapeTypeCount);
		for (var i = int(0); i < b2Shape.e_shapeTypeCount; i++){
			b2Contact.s_registers[i] = new Array(b2Shape.e_shapeTypeCount);
			for (var j = int(0); j < b2Shape.e_shapeTypeCount; j++){
				b2Contact.s_registers[i][j] = new b2ContactRegister();
			}
		}
		
		b2Contact.AddType(b2CircleContact.Create, b2CircleContact.Destroy, b2Shape.e_circleShape, b2Shape.e_circleShape);
		b2Contact.AddType(b2PolyAndCircleContact.Create, b2PolyAndCircleContact.Destroy, b2Shape.e_polygonShape, b2Shape.e_circleShape);
		b2Contact.AddType(b2PolygonContact.Create, b2PolygonContact.Destroy, b2Shape.e_polygonShape, b2Shape.e_polygonShape);
		
	}
  static Create(shape1, shape2, allocator) {
		if (b2Contact.s_initialized == false)
		{
			b2Contact.InitializeRegisters();
			b2Contact.s_initialized = true;
		}
		
		var type1 = int(shape1.m_type);
		var type2 = int(shape2.m_type);
		
		
		
		
		var reg = b2Contact.s_registers[type1][type2];
		var createFcn = reg.createFcn;
		if (createFcn != null)
		{
			if (reg.primary)
			{
				return createFcn(shape1, shape2, allocator);
			}
			else
			{
				var c = createFcn(shape2, shape1, allocator);
				for (var i = int(0); i < c.m_manifoldCount; ++i)
				{
					var m = c.GetManifolds()[ i ];
					m.normal = m.normal.Negative();
				}
				return c;
			}
		}
		else
		{
			return null;
		}
	}
  static Destroy(contact, allocator) {
		
		
		if (contact.m_manifoldCount > 0)
		{
			contact.m_shape1.m_body.WakeUp();
			contact.m_shape2.m_body.WakeUp();
		}
		
		var type1 = int(contact.m_shape1.m_type);
		var type2 = int(contact.m_shape2.m_type);
		
		
		
		
		var reg = b2Contact.s_registers[type1][type2];
		var destroyFcn = reg.destroyFcn;
		destroyFcn(contact, allocator);
	}
  constructor(s1 =null, s2 =null) {
		this.m_flags = 0;
		
		if (!s1 || !s2){
			this.m_shape1 = null;
			this.m_shape2 = null;
			return;
		}
		
		if (s1.IsSensor() || s2.IsSensor())
		{
			this.m_flags |= b2Contact.e_nonSolidFlag;
		}
		
		this.m_shape1 = s1;
		this.m_shape2 = s2;
		
		this.m_manifoldCount = 0;
		
		this.m_friction = Math.sqrt(this.m_shape1.m_friction * this.m_shape2.m_friction);
		this.m_restitution = b2Math.b2Max(this.m_shape1.m_restitution, this.m_shape2.m_restitution);
		
		this.m_prev = null;
		this.m_next = null;
		
		this.m_node1.contact = null;
		this.m_node1.prev = null;
		this.m_node1.next = null;
		this.m_node1.other = null;
		
		this.m_node2.contact = null;
		this.m_node2.prev = null;
		this.m_node2.next = null;
		this.m_node2.other = null;
	}
  Update(listener) {
		var oldCount = int(this.m_manifoldCount);
		
		this.Evaluate(listener);
		
		var newCount = int(this.m_manifoldCount);
		
		var body1 = this.m_shape1.m_body;
		var body2 = this.m_shape2.m_body;
		
		if (newCount == 0 && oldCount > 0)
		{
			body1.WakeUp();
			body2.WakeUp();
		}
		
		
		if (body1.IsStatic() || body1.IsBullet() || body2.IsStatic() || body2.IsBullet())
		{
			this.m_flags &= ~b2Contact.e_slowFlag;
		}
		else
		{
			this.m_flags |= b2Contact.e_slowFlag;
		}
	}
  Evaluate(listener) {}
}
class b2CircleContact extends b2Contact {
  m_manifolds = [new b2Manifold()];
  m_manifold = null;
  m0 = new b2Manifold();
  static Create(shape1, shape2, allocator) {
		return new b2CircleContact(shape1, shape2);
	}
  static Destroy(contact, allocator) {
		
	}
  constructor(shape1, shape2) {
		super(shape1, shape2);
		
		this.m_manifold = this.m_manifolds[0];
		
		
		
		this.m_manifold.pointCount = 0;
		var point = this.m_manifold.points[0];
		point.normalImpulse = 0.0;
		point.tangentImpulse = 0.0;
	}
  Evaluate(listener) {
		var v1 = null;
		var v2 = null;
		var mp0 = null;
		
		var b1 = this.m_shape1.m_body;
		var b2 = this.m_shape2.m_body;
		
		
		
		
		this.m0.Set(this.m_manifold);
		
		b2Collision.b2CollideCircles(this.m_manifold, this.m_shape1, b1.m_xf, this.m_shape2, b2.m_xf);
		
		var cp = b2CircleContact.s_evalCP;
		cp.shape1 = this.m_shape1;
		cp.shape2 = this.m_shape2;
		cp.friction = this.m_friction;
		cp.restitution = this.m_restitution;
		
		if (this.m_manifold.pointCount > 0)
		{
			this.m_manifoldCount = 1;
			var mp = this.m_manifold.points[ 0 ];
			
			if (this.m0.pointCount == 0)
			{
				mp.normalImpulse = 0.0;
				mp.tangentImpulse = 0.0;
	
				if (listener)
				{
					cp.position = b1.GetWorldPoint(mp.localPoint1);
					v1 = b1.GetLinearVelocityFromLocalPoint(mp.localPoint1);
					v2 = b2.GetLinearVelocityFromLocalPoint(mp.localPoint2);
					cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
					cp.normal.SetV(this.m_manifold.normal);
					cp.separation = mp.separation;
					cp.id.key = mp.id._key;
					listener.Add(cp);
				}
			} else
			{
				mp0 = this.m0.points[ 0 ];
				mp.normalImpulse = mp0.normalImpulse;
				mp.tangentImpulse = mp0.tangentImpulse;
				
				if (listener)
				{
					cp.position = b1.GetWorldPoint(mp.localPoint1);
					v1 = b1.GetLinearVelocityFromLocalPoint(mp.localPoint1);
					v2 = b2.GetLinearVelocityFromLocalPoint(mp.localPoint2);
					cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
					cp.normal.SetV(this.m_manifold.normal);
					cp.separation = mp.separation;
					cp.id.key = mp.id._key;
					listener.Persist(cp);
				}
			}
		}
		else
		{
			this.m_manifoldCount = 0;
			if (this.m0.pointCount > 0 && listener)
			{
				mp0 = this.m0.points[ 0 ];
				cp.position = b1.GetWorldPoint(mp0.localPoint1);
				v1 = b1.GetLinearVelocityFromLocalPoint(mp0.localPoint1);
				v2 = b2.GetLinearVelocityFromLocalPoint(mp0.localPoint2);
				cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
				cp.normal.SetV(this.m0.normal);
				cp.separation = mp0.separation;
				cp.id.key = mp0.id._key;
				listener.Remove(cp);
			}
		}
	}
  GetManifolds() {
		return this.m_manifolds;
	}
}
class b2ShapeDef {
  type = int(b2Shape.e_unknownShape);
  userData = null;
  friction = 0.2;
  restitution = 0.0;
  density = 0.0;
  isSensor = false;
  filter = new b2FilterData();
}
class b2CircleDef extends b2ShapeDef {
  localPosition = new b2Vec2(0.0, 0.0);
  radius = NaN;
  constructor() {super();

		this.type = b2Shape.e_circleShape;
		this.radius = 1.0;
	}
}
class b2Shape {
  m_type = 0;
  m_next = null;
  m_body = null;
  m_sweepRadius = NaN;
  m_density = NaN;
  m_friction = NaN;
  m_restitution = NaN;
  m_proxyId = 0;
  m_filter = null;
  m_isSensor = false;
  m_userData = undefined;
  GetType() {
		return this.m_type;
	}
  IsSensor() {
		return this.m_isSensor;
	}
  SetFilterData(filter) {
		this.m_filter = filter.Copy();
	}
  GetFilterData() {
		return this.m_filter.Copy();
	}
  GetBody() {
		return this.m_body;
	}
  GetNext() {
		return this.m_next;
	}
  GetUserData() {
		return this.m_userData;
	}
  SetUserData(data) {
		this.m_userData = data;
	}
  TestPoint(xf, p) {return false}
  TestSegment(xf, lambda, normal, segment, maxLambda) {return false}
  ComputeAABB(aabb, xf) {}
  ComputeSweptAABB(aabb, xf1, xf2) {}
  ComputeMass(massData) {}
  GetSweepRadius() {
		return this.m_sweepRadius;
	}
  GetFriction() {
		return this.m_friction;
	}
  GetRestitution() {
		return this.m_restitution;
	}
  static Create(def, allocator) {
		switch (def.type)
		{
		case b2Shape.e_circleShape:
			{
				
				return new b2CircleShape(def);
			}
		
		case b2Shape.e_polygonShape:
			{
				
				return new b2PolygonShape(def);
			}
		
		default:
			
			return null;
		}
	}
  static Destroy(shape, allocator) {
		
	}
  constructor(def) {
		
		this.m_userData = def.userData;
		this.m_friction = def.friction;
		this.m_restitution = def.restitution;
		this.m_density = def.density;
		this.m_body = null;
		this.m_sweepRadius = 0.0;
		
		this.m_next = null;
		
		this.m_proxyId = b2Pair.b2_nullProxy;
		
		this.m_filter = def.filter.Copy();
		
		this.m_isSensor = def.isSensor;
		
	}
  CreateProxy(broadPhase, transform) {
		
		
		
		var aabb = b2Shape.s_proxyAABB;
		this.ComputeAABB(aabb, transform);
		
		var inRange = broadPhase.InRange(aabb);
		
		
		
		
		if (inRange)
		{
			this.m_proxyId = broadPhase.CreateProxy(aabb, this);
		}
		else
		{
			this.m_proxyId = b2Pair.b2_nullProxy;
		}
		
	}
  DestroyProxy(broadPhase) {
		
		if (this.m_proxyId != b2Pair.b2_nullProxy)
		{
			broadPhase.DestroyProxy(this.m_proxyId);
			this.m_proxyId = b2Pair.b2_nullProxy;
		}
		
	}
  Synchronize(broadPhase, transform1, transform2) {
		
		if (this.m_proxyId == b2Pair.b2_nullProxy)
		{	
			return false;
		}
		
		
		var aabb = b2Shape.s_syncAABB;
		this.ComputeSweptAABB(aabb, transform1, transform2);
		
		if (broadPhase.InRange(aabb))
		{
			broadPhase.MoveProxy(this.m_proxyId, aabb);
			return true;
		}
		else
		{
			return false;
		}
		
	}
  RefilterProxy(broadPhase, transform) {
		
		if (this.m_proxyId == b2Pair.b2_nullProxy)
		{
			return;
		}
		
		broadPhase.DestroyProxy(this.m_proxyId);
		
		var aabb = b2Shape.s_resetAABB;
		this.ComputeAABB(aabb, transform);
		
		var inRange = broadPhase.InRange(aabb);
		
		if (inRange)
		{
			this.m_proxyId = broadPhase.CreateProxy(aabb, this);
		}
		else
		{
			this.m_proxyId = b2Pair.b2_nullProxy;
		}
		
	}
  UpdateSweepRadius(center) {}
}
class b2CircleShape extends b2Shape {
  m_localPosition = new b2Vec2();
  m_radius = NaN;
  TestPoint(transform, p) {
		
		var tMat = transform.R;
		var dX = transform.position.x + (tMat.col1.x * this.m_localPosition.x + tMat.col2.x * this.m_localPosition.y);
		var dY = transform.position.y + (tMat.col1.y * this.m_localPosition.x + tMat.col2.y * this.m_localPosition.y);
		
		dX = p.x - dX;
		dY = p.y - dY;
		
		return (dX*dX + dY*dY) <= this.m_radius * this.m_radius;
	}
  TestSegment(transform, lambda, normal, segment, maxLambda) {
		
		var tMat = transform.R;
		var positionX = transform.position.x + (tMat.col1.x * this.m_localPosition.x + tMat.col2.x * this.m_localPosition.y);
		var positionY = transform.position.y + (tMat.col1.y * this.m_localPosition.x + tMat.col2.y * this.m_localPosition.y);
		
		
		var sX = segment.p1.x - positionX;
		var sY = segment.p1.y - positionY;
		
		var b = (sX*sX + sY*sY) - this.m_radius * this.m_radius;
		
		
		if (b < 0.0)
		{
			return false;
		}
		
		
		
		var rX = segment.p2.x - segment.p1.x;
		var rY = segment.p2.y - segment.p1.y;
		
		var c = (sX*rX + sY*rY);
		
		var rr = (rX*rX + rY*rY);
		var sigma = c * c - rr * b;
		
		
		if (sigma < 0.0 || rr < Number.MIN_VALUE)
		{
			return false;
		}
		
		
		var a = -(c + Math.sqrt(sigma));
		
		
		if (0.0 <= a && a <= maxLambda * rr)
		{
			a /= rr;
			
			lambda[0] = a;
			
			normal.x = sX + a * rX;
			normal.y = sY + a * rY;
			normal.Normalize();
			return true;
		}
		
		return false;
	}
  ComputeAABB(aabb, transform) {
		
		var tMat = transform.R;
		var pX = transform.position.x + (tMat.col1.x * this.m_localPosition.x + tMat.col2.x * this.m_localPosition.y);
		var pY = transform.position.y + (tMat.col1.y * this.m_localPosition.x + tMat.col2.y * this.m_localPosition.y);
		aabb.lowerBound.Set(pX - this.m_radius, pY - this.m_radius);
		aabb.upperBound.Set(pX + this.m_radius, pY + this.m_radius);
	}
  ComputeSweptAABB(aabb, transform1, transform2) {
		var tMat = null;
		
		tMat = transform1.R;
		var p1X = transform1.position.x + (tMat.col1.x * this.m_localPosition.x + tMat.col2.x * this.m_localPosition.y);
		var p1Y = transform1.position.y + (tMat.col1.y * this.m_localPosition.x + tMat.col2.y * this.m_localPosition.y);
		
		tMat = transform2.R;
		var p2X = transform2.position.x + (tMat.col1.x * this.m_localPosition.x + tMat.col2.x * this.m_localPosition.y);
		var p2Y = transform2.position.y + (tMat.col1.y * this.m_localPosition.x + tMat.col2.y * this.m_localPosition.y);
		
		
		
		
		
		aabb.lowerBound.Set((p1X < p2X ? p1X : p2X) - this.m_radius, (p1Y < p2Y ? p1Y : p2Y) - this.m_radius);
		
		aabb.upperBound.Set((p1X > p2X ? p1X : p2X) + this.m_radius, (p1Y > p2Y ? p1Y : p2Y) + this.m_radius);
	}
  ComputeMass(massData) {
		massData.mass = this.m_density * b2Settings.b2_pi * this.m_radius * this.m_radius;
		massData.center.SetV(this.m_localPosition);
		
		
		
		massData.I = massData.mass * (0.5 * this.m_radius * this.m_radius + (this.m_localPosition.x*this.m_localPosition.x + this.m_localPosition.y*this.m_localPosition.y));
	}
  GetLocalPosition() {
		return this.m_localPosition;
	}
  GetRadius() {
		return this.m_radius;
	}
  constructor(def) {
		super(def);
		
		
		var circleDef = def;
		
		this.m_type = b2Shape.e_circleShape;
		this.m_localPosition.SetV(circleDef.localPosition);
		this.m_radius = circleDef.radius;
		
	}
  UpdateSweepRadius(center) {
		
		
		
		var dX = this.m_localPosition.x - center.x;
		var dY = this.m_localPosition.y - center.y;
		dX = Math.sqrt(dX*dX + dY*dY); 
		
		this.m_sweepRadius = dX + this.m_radius - b2Settings.b2_toiSlop;
	}
}
class b2Collision {
  static ClipSegmentToLine(vOut, vIn, normal, offset) {
		var cv = null;
		
		
		var numOut = int(0);
		
		cv = vIn[0];
		var vIn0 = cv.v;
		cv = vIn[1];
		var vIn1 = cv.v;
		
		
		var distance0 = b2Math.b2Dot(normal, vIn0) - offset;
		var distance1 = b2Math.b2Dot(normal, vIn1) - offset;
		
		
		if (distance0 <= 0.0) vOut[numOut++] = vIn[0];
		if (distance1 <= 0.0) vOut[numOut++] = vIn[1];
		
		
		if (distance0 * distance1 < 0.0)
		{
			
			var interp = distance0 / (distance0 - distance1);
			
			
			cv = vOut[numOut];
			var tVec = cv.v;
			tVec.x = vIn0.x + interp * (vIn1.x - vIn0.x);
			tVec.y = vIn0.y + interp * (vIn1.y - vIn0.y);
			cv = vOut[numOut];
			var cv2 = null;
			if (distance0 > 0.0)
			{
				cv2 = vIn[0];
				cv.id = cv2.id;
			}
			else
			{
				cv2 = vIn[1];
				cv.id = cv2.id;
			}
			++numOut;
		}
		
		return numOut;
	}
  static EdgeSeparation(poly1, xf1, edge1, poly2, xf2) {edge1 = int(edge1);
		var count1 = int(poly1.m_vertexCount);
		var vertices1 = poly1.m_vertices;
		var normals1 = poly1.m_normals;
		
		var count2 = int(poly2.m_vertexCount);
		var vertices2 = poly2.m_vertices;
		
		
		
		var tMat = null;
		var tVec = null;
		
		
		
		tMat = xf1.R;
		tVec = normals1[edge1];
		var normal1WorldX = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var normal1WorldY = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		tMat = xf2.R;
		var normal1X = (tMat.col1.x * normal1WorldX + tMat.col1.y * normal1WorldY);
		var normal1Y = (tMat.col2.x * normal1WorldX + tMat.col2.y * normal1WorldY);
		
		
		var index = int(0);
		var minDot = Number.MAX_VALUE;
		for (var i = int(0); i < count2; ++i)
		{
			
			tVec = vertices2[i];
			var dot = tVec.x * normal1X + tVec.y * normal1Y;
			if (dot < minDot)
			{
				minDot = dot;
				index = i;
			}
		}
		
		
		tVec = vertices1[edge1];
		tMat = xf1.R;
		var v1X = xf1.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var v1Y = xf1.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		tVec = vertices2[index];
		tMat = xf2.R;
		var v2X = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var v2Y = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		
		v2X -= v1X;
		v2Y -= v1Y;
		
		var separation = v2X * normal1WorldX + v2Y * normal1WorldY;
		return separation;
	}
  static FindMaxSeparation(edgeIndex, poly1, xf1, poly2, xf2) {
		var count1 = int(poly1.m_vertexCount);
		var normals1 = poly1.m_normals;
		
		var tVec = null;
		var tMat = null;
		
		
		
		tMat = xf2.R;
		tVec = poly2.m_centroid;
		var dX = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var dY = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		tMat = xf1.R;
		tVec = poly1.m_centroid;
		dX -= xf1.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		dY -= xf1.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		
		var dLocal1X = (dX * xf1.R.col1.x + dY * xf1.R.col1.y);
		var dLocal1Y = (dX * xf1.R.col2.x + dY * xf1.R.col2.y);
		
		
		var edge = int(0);
		var maxDot = -Number.MAX_VALUE;
		for (var i = int(0); i < count1; ++i)
		{
			
			tVec = normals1[i];
			var dot = (tVec.x * dLocal1X + tVec.y * dLocal1Y);
			if (dot > maxDot)
			{
				maxDot = dot;
				edge = i;
			}
		}
		
		
		var s = b2Collision.EdgeSeparation(poly1, xf1, edge, poly2, xf2);
		if (s > 0.0)
		{
			return s;
		}
		
		
		var prevEdge = int(edge - 1 >= 0 ? edge - 1 : count1 - 1);
		var sPrev = b2Collision.EdgeSeparation(poly1, xf1, prevEdge, poly2, xf2);
		if (sPrev > 0.0)
		{
			return sPrev;
		}
		
		
		var nextEdge = int(edge + 1 < count1 ? edge + 1 : 0);
		var sNext = b2Collision.EdgeSeparation(poly1, xf1, nextEdge, poly2, xf2);
		if (sNext > 0.0)
		{
			return sNext;
		}
		
		
		var bestEdge = 0;
		var bestSeparation = NaN;
		var increment = 0;
		if (sPrev > s && sPrev > sNext)
		{
			increment = -1;
			bestEdge = prevEdge;
			bestSeparation = sPrev;
		}
		else if (sNext > s)
		{
			increment = 1;
			bestEdge = nextEdge;
			bestSeparation = sNext;
		}
		else
		{
			
			edgeIndex[0] = edge;
			return s;
		}
		
		
		while (true)
		{
			
			if (increment == -1)
				edge = bestEdge - 1 >= 0 ? bestEdge - 1 : count1 - 1;
			else
				edge = bestEdge + 1 < count1 ? bestEdge + 1 : 0;
			
			s = b2Collision.EdgeSeparation(poly1, xf1, edge, poly2, xf2);
			if (s > 0.0)
			{
				return s;
			}
			
			if (s > bestSeparation)
			{
				bestEdge = edge;
				bestSeparation = s;
			}
			else
			{
				break;
			}
		}
		
		
		edgeIndex[0] = bestEdge;
		return bestSeparation;
	}
  static FindIncidentEdge(c, poly1, xf1, edge1, poly2, xf2) {edge1 = int(edge1);
		var count1 = int(poly1.m_vertexCount);
		var normals1 = poly1.m_normals;
		
		var count2 = int(poly2.m_vertexCount);
		var vertices2 = poly2.m_vertices;
		var normals2 = poly2.m_normals;
		
		
		
		var tMat = null;
		var tVec = null;
		
		
		
		tMat = xf1.R;
		tVec = normals1[edge1];
		var normal1X = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var normal1Y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		tMat = xf2.R;
		var tX = (tMat.col1.x * normal1X + tMat.col1.y * normal1Y);
		normal1Y = 		(tMat.col2.x * normal1X + tMat.col2.y * normal1Y);
		normal1X = tX;
		
		
		var index = int(0);
		var minDot = Number.MAX_VALUE;
		for (var i = int(0); i < count2; ++i)
		{
			
			tVec = normals2[i];
			var dot = (normal1X * tVec.x + normal1Y * tVec.y);
			if (dot < minDot)
			{
				minDot = dot;
				index = i;
			}
		}
		
		var tClip = null;
		
		var i1 = int(index);
		var i2 = int(i1 + 1 < count2 ? i1 + 1 : 0);
		
		tClip = c[0];
		
		tVec = vertices2[i1];
		tMat = xf2.R;
		tClip.v.x = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		tClip.v.y = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		tClip.id.features.referenceEdge = edge1;
		tClip.id.features.incidentEdge = i1;
		tClip.id.features.incidentVertex = 0;
		
		tClip = c[1];
		
		tVec = vertices2[i2];
		tMat = xf2.R;
		tClip.v.x = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		tClip.v.y = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		tClip.id.features.referenceEdge = edge1;
		tClip.id.features.incidentEdge = i2;
		tClip.id.features.incidentVertex = 1;
	}
  static b2CollidePolygons(manifold, polyA, xfA, polyB, xfB) {
		var cv = null;
		
		manifold.pointCount = 0;

		var edgeA = int(0);
		var edgeAO = [edgeA];
		var separationA = b2Collision.FindMaxSeparation(edgeAO, polyA, xfA, polyB, xfB);
		edgeA = edgeAO[0];
		if (separationA > 0.0)
			return;

		var edgeB = int(0);
		var edgeBO = [edgeB];
		var separationB = b2Collision.FindMaxSeparation(edgeBO, polyB, xfB, polyA, xfA);
		edgeB = edgeBO[0];
		if (separationB > 0.0)
			return;

		var poly1 = null;	
		var poly2 = null;	
		var xf1 = new b2XForm();
		var xf2 = new b2XForm();
		var edge1 = 0;		
		var flip = 0;
		var k_relativeTol = 0.98;
		var k_absoluteTol = 0.001;

		
		if (separationB > k_relativeTol * separationA + k_absoluteTol)
		{
			poly1 = polyB;
			poly2 = polyA;
			xf1.Set(xfB);
			xf2.Set(xfA);
			edge1 = edgeB;
			flip = 1;
		}
		else
		{
			poly1 = polyA;
			poly2 = polyB;
			xf1.Set(xfA);
			xf2.Set(xfB);
			edge1 = edgeA;
			flip = 0;
		}

		var incidentEdge = [new ClipVertex(), new ClipVertex()];
		b2Collision.FindIncidentEdge(incidentEdge, poly1, xf1, edge1, poly2, xf2);

		var count1 = int(poly1.m_vertexCount);
		var vertices1 = poly1.m_vertices;

		var tVec = vertices1[edge1];
		var v11 = tVec.Copy();
		if (edge1 + 1 < count1) {
			tVec = vertices1[int(edge1+1)];
			var v12 = tVec.Copy();
		} else {
			tVec = vertices1[0];
			v12 = tVec.Copy();
		}

		var dv = b2Math.SubtractVV(v12 , v11);
		var sideNormal = b2Math.b2MulMV(xf1.R, b2Math.SubtractVV(v12 , v11));
		sideNormal.Normalize();
		var frontNormal = b2Math.b2CrossVF(sideNormal, 1.0);
		
		v11 = b2Math.b2MulX(xf1, v11);
		v12 = b2Math.b2MulX(xf1, v12);

		var frontOffset = b2Math.b2Dot(frontNormal, v11);
		var sideOffset1 = -b2Math.b2Dot(sideNormal, v11);
		var sideOffset2 = b2Math.b2Dot(sideNormal, v12);

		
		var clipPoints1 = [new ClipVertex(), new ClipVertex()];
		var clipPoints2 = [new ClipVertex(), new ClipVertex()];
		var np = 0;

		
		
		np = b2Collision.ClipSegmentToLine(clipPoints1, incidentEdge, sideNormal.Negative(), sideOffset1);

		if (np < 2)
			return;

		
		np = b2Collision.ClipSegmentToLine(clipPoints2, clipPoints1,  sideNormal, sideOffset2);

		if (np < 2)
			return;

		
		manifold.normal = flip ? frontNormal.Negative() : frontNormal.Copy();

		var pointCount = int(0);
		for (var i = int(0); i < b2Settings.b2_maxManifoldPoints; ++i)
		{
			cv = clipPoints2[i];
			var separation = b2Math.b2Dot(frontNormal, cv.v) - frontOffset;

			if (separation <= 0.0)
			{
				var cp = manifold.points[ pointCount ];
				cp.separation = separation;
				cp.localPoint1 = b2Math.b2MulXT(xfA, cv.v);
				cp.localPoint2 = b2Math.b2MulXT(xfB, cv.v);
				cp.id.key = cv.id._key;
				cp.id.features.flip = flip;
				++pointCount;
			}
		}

		manifold.pointCount = pointCount;
	}
  static b2CollideCircles(manifold, circle1, xf1, circle2, xf2) {
		manifold.pointCount = 0;
		
		var tMat = null;
		var tVec = null;
		
		
		tMat = xf1.R; tVec = circle1.m_localPosition;
		var p1X = xf1.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var p1Y = xf1.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		tMat = xf2.R; tVec = circle2.m_localPosition;
		var p2X = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var p2Y = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		var dX = p2X - p1X;
		var dY = p2Y - p1Y;
		
		var distSqr = dX * dX + dY * dY;
		var r1 = circle1.m_radius;
		var r2 = circle2.m_radius;
		var radiusSum = r1 + r2;
		if (distSqr > radiusSum * radiusSum)
		{
			return;
		}
		
		var separation = NaN;
		if (distSqr < Number.MIN_VALUE)
		{
			separation = -radiusSum;
			manifold.normal.Set(0.0, 1.0);
		}
		else
		{
			var dist = Math.sqrt(distSqr);
			separation = dist - radiusSum;
			var a = 1.0 / dist;
			manifold.normal.x = a * dX;
			manifold.normal.y = a * dY;
		}
		
		manifold.pointCount = 1;
		var tPoint = manifold.points[0];
		tPoint.id.key = 0;
		tPoint.separation = separation;
		
		p1X += r1 * manifold.normal.x;
		p1Y += r1 * manifold.normal.y;
		p2X -= r2 * manifold.normal.x;
		p2Y -= r2 * manifold.normal.y;
		
		
		var pX = 0.5 * (p1X + p2X);
		var pY = 0.5 * (p1Y + p2Y);
		
		
		var tX = pX - xf1.position.x;
		var tY = pY - xf1.position.y;
		tPoint.localPoint1.x = (tX * xf1.R.col1.x + tY * xf1.R.col1.y );
		tPoint.localPoint1.y = (tX * xf1.R.col2.x + tY * xf1.R.col2.y );
		
		tX = pX - xf2.position.x;
		tY = pY - xf2.position.y;
		tPoint.localPoint2.x = (tX * xf2.R.col1.x + tY * xf2.R.col1.y );
		tPoint.localPoint2.y = (tX * xf2.R.col2.x + tY * xf2.R.col2.y );
	}
  static b2CollidePolygonAndCircle(manifold, polygon, xf1, circle, xf2) {
		manifold.pointCount = 0;
		var tPoint = null;
		
		var dX = NaN;
		var dY = NaN;
		var positionX = NaN;
		var positionY = NaN;
		
		var tVec = null;
		var tMat = null;
		
		
		
		tMat = xf2.R;
		tVec = circle.m_localPosition;
		var cX = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var cY = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		
		dX = cX - xf1.position.x;
		dY = cY - xf1.position.y;
		tMat = xf1.R;
		var cLocalX = (dX * tMat.col1.x + dY * tMat.col1.y);
		var cLocalY = (dX * tMat.col2.x + dY * tMat.col2.y);
		
		var dist = NaN;
		
		
		var normalIndex = int(0);
		var separation = -Number.MAX_VALUE;
		var radius = circle.m_radius;
		var vertexCount = int(polygon.m_vertexCount);
		var vertices = polygon.m_vertices;
		var normals = polygon.m_normals;

		for (var i = int(0); i < vertexCount; ++i)
		{
			
			tVec = vertices[i];
			dX = cLocalX-tVec.x;
			dY = cLocalY-tVec.y;
			tVec = normals[i];
			var s = tVec.x * dX + tVec.y * dY;
			
			if (s > radius)
			{
				
				return;
			}
			
			if (s > separation)
			{
				separation = s;
				normalIndex = i;
			}
		}
		
		
		if (separation < Number.MIN_VALUE)
		{
			manifold.pointCount = 1;
			
			tVec = normals[normalIndex];
			tMat = xf1.R;
			manifold.normal.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
			manifold.normal.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
			
			tPoint = manifold.points[0];
			tPoint.id.features.incidentEdge = normalIndex;
			tPoint.id.features.incidentVertex = b2Collision.b2_nullFeature;
			tPoint.id.features.referenceEdge = 0;
			tPoint.id.features.flip = 0;
			
			positionX = cX - radius * manifold.normal.x;
			positionY = cY - radius * manifold.normal.y;
			
			dX = positionX - xf1.position.x;
			dY = positionY - xf1.position.y;
			tMat = xf1.R;
			tPoint.localPoint1.x = (dX*tMat.col1.x + dY*tMat.col1.y);
			tPoint.localPoint1.y = (dX*tMat.col2.x + dY*tMat.col2.y);
			
			dX = positionX - xf2.position.x;
			dY = positionY - xf2.position.y;
			tMat = xf2.R;
			tPoint.localPoint2.x = (dX*tMat.col1.x + dY*tMat.col1.y);
			tPoint.localPoint2.y = (dX*tMat.col2.x + dY*tMat.col2.y);
			
			tPoint.separation = separation - radius;
			return;
		}
		
		
		var vertIndex1 = int(normalIndex);
		var vertIndex2 = int(vertIndex1 + 1 < vertexCount ? vertIndex1 + 1 : 0);
		tVec = vertices[vertIndex1];
		var tVec2 = vertices[vertIndex2];
		
		var eX = tVec2.x - tVec.x;
		var eY = tVec2.y - tVec.y;
		
		
		var length = Math.sqrt(eX*eX + eY*eY);
		eX /= length;
		eY /= length;
		
		
		
		
		dX = cLocalX - tVec.x;
		dY = cLocalY - tVec.y;
		var u = dX*eX + dY*eY;
		
		tPoint = manifold.points[0];
		
		var pX = NaN, pY = NaN;
		if (u <= 0.0)
		{
			pX = tVec.x;
			pY = tVec.y;
			tPoint.id.features.incidentEdge = b2Collision.b2_nullFeature;
			tPoint.id.features.incidentVertex = vertIndex1;
		}
		else if (u >= length)
		{
			pX = tVec2.x;
			pY = tVec2.y;
			tPoint.id.features.incidentEdge = b2Collision.b2_nullFeature;
			tPoint.id.features.incidentVertex = vertIndex2;
		}
		else
		{
			
			pX = eX * u + tVec.x;
			pY = eY * u + tVec.y;
			tPoint.id.features.incidentEdge = normalIndex;
			tPoint.id.features.incidentVertex = 0;
		}
		
		
		dX = cLocalX - pX;
		dY = cLocalY - pY;
		
		dist = Math.sqrt(dX*dX + dY*dY);
		dX /= dist;
		dY /= dist;
		if (dist > radius)
		{
			return;
		}
		
		manifold.pointCount = 1;
		
		tMat = xf1.R;
		manifold.normal.x = tMat.col1.x * dX + tMat.col2.x * dY;
		manifold.normal.y = tMat.col1.y * dX + tMat.col2.y * dY;
		
		positionX = cX - radius * manifold.normal.x;
		positionY = cY - radius * manifold.normal.y;
		
		dX = positionX - xf1.position.x;
		dY = positionY - xf1.position.y;
		tMat = xf1.R;
		tPoint.localPoint1.x = (dX*tMat.col1.x + dY*tMat.col1.y);
		tPoint.localPoint1.y = (dX*tMat.col2.x + dY*tMat.col2.y);
		
		dX = positionX - xf2.position.x;
		dY = positionY - xf2.position.y;
		tMat = xf2.R;
		tPoint.localPoint2.x = (dX*tMat.col1.x + dY*tMat.col1.y);
		tPoint.localPoint2.y = (dX*tMat.col2.x + dY*tMat.col2.y);
		tPoint.separation = dist - radius;
		tPoint.id.features.referenceEdge = 0;
		tPoint.id.features.flip = 0;
	}
  static b2TestOverlap(a, b) {
		var t1 = b.lowerBound;
		var t2 = a.upperBound;
		
		var d1X = t1.x - t2.x;
		var d1Y = t1.y - t2.y;
		
		t1 = a.lowerBound;
		t2 = b.upperBound;
		var d2X = t1.x - t2.x;
		var d2Y = t1.y - t2.y;
		
		if (d1X > 0.0 || d1Y > 0.0)
			return false;
		
		if (d2X > 0.0 || d2Y > 0.0)
			return false;
		
		return true;
	}
}
class b2ContactConstraint {
  points = null;
  normal = new b2Vec2();
  manifold = null;
  body1 = null;
  body2 = null;
  friction = NaN;
  restitution = NaN;
  pointCount = 0;
  constructor() {
		this.points = new Array(b2Settings.b2_maxManifoldPoints);
		for (var i = int(0); i < b2Settings.b2_maxManifoldPoints; i++){
			this.points[i] = new b2ContactConstraintPoint();
		}
		
		
	}
}
class b2ContactConstraintPoint {
  localAnchor1 = new b2Vec2();
  localAnchor2 = new b2Vec2();
  r1 = new b2Vec2();
  r2 = new b2Vec2();
  normalImpulse = NaN;
  tangentImpulse = NaN;
  positionImpulse = NaN;
  normalMass = NaN;
  tangentMass = NaN;
  equalizedMass = NaN;
  separation = NaN;
  velocityBias = NaN;
}
class b2ContactEdge {
  other = null;
  contact = null;
  prev = null;
  next = null;
}
class b2ContactFilter {
  ShouldCollide(shape1, shape2) {
		var filter1 = shape1.GetFilterData();
		var filter2 = shape2.GetFilterData();
		
		if (filter1.groupIndex == filter2.groupIndex && filter1.groupIndex != 0)
		{
			return filter1.groupIndex > 0;
		}
		
		var collide = (filter1.maskBits & filter2.categoryBits) != 0 && (filter1.categoryBits & filter2.maskBits) != 0;
		return collide;
	}
}
class b2ContactID {
  features = new Features();
  _key = 0;
  constructor() {
		this.features._m_id = this;
		
	}
  Set(id) {
		this.key = id._key;
	}
  Copy() {
		var id = new b2ContactID();
		id.key = this.key;
		return id;
	}
  get key() {
		return this._key;
	}
  set key(value) {value = uint(value);
		this._key = value;
		this.features._referenceEdge = this._key & 0x000000ff;
		this.features._incidentEdge = ((this._key & 0x0000ff00) >> 8) & 0x000000ff;
		this.features._incidentVertex = ((this._key & 0x00ff0000) >> 16) & 0x000000ff;
		this.features._flip = ((this._key & 0xff000000) >> 24) & 0x000000ff;
	}
}
class b2ContactListener {
  Add(point) {}
  Persist(point) {}
  Remove(point) {}
  Result(point) {}
}
class b2PairCallback {
  PairAdded(proxyUserData1, proxyUserData2) {return null}
  PairRemoved(proxyUserData1, proxyUserData2, pairUserData) {}
}
class b2ContactManager extends b2PairCallback {
  m_world = null;
  m_nullContact = new b2NullContact();
  m_destroyImmediate = false;
  constructor() {super();

		this.m_world = null;
		this.m_destroyImmediate = false;
	}
  PairAdded(proxyUserData1, proxyUserData2) {
		var shape1 = proxyUserData1;
		var shape2 = proxyUserData2;
		
		var body1 = shape1.m_body;
		var body2 = shape2.m_body;
		
		if (body1.IsStatic() && body2.IsStatic())
		{
			return this.m_nullContact;
		}
		
		if (shape1.m_body == shape2.m_body)
		{
			return this.m_nullContact;
		}
		
		if (body2.IsConnected(body1))
		{
			return this.m_nullContact;
		}
		
		if (this.m_world.m_contactFilter != null && this.m_world.m_contactFilter.ShouldCollide(shape1, shape2) == false)
		{
			return this.m_nullContact;
		}
		
		
		var c = b2Contact.Create(shape1, shape2, this.m_world.m_blockAllocator);
		
		if (c == null)
		{
			return this.m_nullContact;
		}
		
		
		shape1 = c.m_shape1;
		shape2 = c.m_shape2;
		body1 = shape1.m_body;
		body2 = shape2.m_body;
		
		
		c.m_prev = null;
		c.m_next = this.m_world.m_contactList;
		if (this.m_world.m_contactList != null)
		{
			this.m_world.m_contactList.m_prev = c;
		}
		this.m_world.m_contactList = c;
		
		
		
		
		
		c.m_node1.contact = c;
		c.m_node1.other = body2;
		
		c.m_node1.prev = null;
		c.m_node1.next = body1.m_contactList;
		if (body1.m_contactList != null)
		{
			body1.m_contactList.prev = c.m_node1;
		}
		body1.m_contactList = c.m_node1;
		
		
		c.m_node2.contact = c;
		c.m_node2.other = body1;
		
		c.m_node2.prev = null;
		c.m_node2.next = body2.m_contactList;
		if (body2.m_contactList != null)
		{
			body2.m_contactList.prev = c.m_node2;
		}
		body2.m_contactList = c.m_node2;
		
		++this.m_world.m_contactCount;
		return c;
		
	}
  PairRemoved(proxyUserData1, proxyUserData2, pairUserData) {
		
		if (pairUserData == null)
		{
			return;
		}
		
		var c = pairUserData;
		if (c == this.m_nullContact)
		{
			return;
		}
		
		
		
		this.Destroy(c);
	}
  Destroy(c) {
		
		var shape1 = c.m_shape1;
		var shape2 = c.m_shape2;
		
		
		var manifoldCount = int(c.m_manifoldCount);
		if (manifoldCount > 0 && this.m_world.m_contactListener)
		{
			var b1 = shape1.m_body;
			var b2 = shape2.m_body;

			var manifolds = c.GetManifolds();
			var cp = b2ContactManager.s_evalCP;
			cp.shape1 = c.m_shape1;
			cp.shape2 = c.m_shape1;
			cp.friction = c.m_friction;
			cp.restitution = c.m_restitution;
			
			for (var i = int(0); i < manifoldCount; ++i)
			{
				var manifold = manifolds[ i ];
				cp.normal.SetV(manifold.normal);
				
				for (var j = int(0); j < manifold.pointCount; ++j)
				{
					var mp = manifold.points[j];
					cp.position = b1.GetWorldPoint(mp.localPoint1);
					var v1 = b1.GetLinearVelocityFromLocalPoint(mp.localPoint1);
					var v2 = b2.GetLinearVelocityFromLocalPoint(mp.localPoint2);
					cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
					cp.separation = mp.separation;
					cp.id.key = mp.id._key;
					this.m_world.m_contactListener.Remove(cp);
				}
			}
		}
		
		
		if (c.m_prev)
		{
			c.m_prev.m_next = c.m_next;
		}
		
		if (c.m_next)
		{
			c.m_next.m_prev = c.m_prev;
		}
		
		if (c == this.m_world.m_contactList)
		{
			this.m_world.m_contactList = c.m_next;
		}
		
		var body1 = shape1.m_body;
		var body2 = shape2.m_body;
		
		
		if (c.m_node1.prev)
		{
			c.m_node1.prev.next = c.m_node1.next;
		}
		
		if (c.m_node1.next)
		{
			c.m_node1.next.prev = c.m_node1.prev;
		}
		
		if (c.m_node1 == body1.m_contactList)
		{
			body1.m_contactList = c.m_node1.next;
		}
		
		
		if (c.m_node2.prev)
		{
			c.m_node2.prev.next = c.m_node2.next;
		}
		
		if (c.m_node2.next)
		{
			c.m_node2.next.prev = c.m_node2.prev;
		}
		
		if (c.m_node2 == body2.m_contactList)
		{
			body2.m_contactList = c.m_node2.next;
		}
		
		
		b2Contact.Destroy(c, this.m_world.m_blockAllocator);
		--this.m_world.m_contactCount;
	}
  Collide() {
		
		for (var c = this.m_world.m_contactList; c; c = c.m_next)
		{
			var body1 = c.m_shape1.m_body;
			var body2 = c.m_shape2.m_body;
			if (body1.IsSleeping() && body2.IsSleeping())
			{
				continue;
			}
			
			c.Update(this.m_world.m_contactListener);
		}
	}
}
class b2ContactPoint {
  shape1 = null;
  shape2 = null;
  position = new b2Vec2();
  velocity = new b2Vec2();
  normal = new b2Vec2();
  separation = NaN;
  friction = NaN;
  restitution = NaN;
  id = new b2ContactID();
}
class b2ContactRegister {
  createFcn = null;
  destroyFcn = null;
  primary = false;
}
class b2ContactResult {
  shape1 = null;
  shape2 = null;
  position = new b2Vec2();
  normal = new b2Vec2();
  normalImpulse = NaN;
  tangentImpulse = NaN;
  id = new b2ContactID();
}
class b2ContactSolver {
  m_step = new b2TimeStep();
  m_allocator = undefined;
  m_constraints = new Array();
  m_constraintCount = 0;
  constructor(step, contacts, contactCount, allocator) {contactCount = int(contactCount);
		var contact = null;
		
		
		this.m_step.dt = step.dt;
		this.m_step.inv_dt = step.inv_dt;
		this.m_step.maxIterations = step.maxIterations;
		
		this.m_allocator = allocator;
		
		var i = 0;
		var tVec = null;
		var tMat = null;
		
		this.m_constraintCount = 0;
		for (i = 0; i < contactCount; ++i)
		{
			
			contact = contacts[i];
			this.m_constraintCount += contact.m_manifoldCount;
		}
		
		
		for (i = 0; i < this.m_constraintCount; i++){
			this.m_constraints[i] = new b2ContactConstraint();
		}
		
		var count = int(0);
		for (i = 0; i < contactCount; ++i)
		{
			contact = contacts[i];
			var b1 = contact.m_shape1.m_body;
			var b2 = contact.m_shape2.m_body;
			var manifoldCount = int(contact.m_manifoldCount);
			var manifolds = contact.GetManifolds();
			var friction = contact.m_friction;
			var restitution = contact.m_restitution;
			
			
			var v1X = b1.m_linearVelocity.x;
			var v1Y = b1.m_linearVelocity.y;
			
			var v2X = b2.m_linearVelocity.x;
			var v2Y = b2.m_linearVelocity.y;
			var w1 = b1.m_angularVelocity;
			var w2 = b2.m_angularVelocity;
			
			for (var j = int(0); j < manifoldCount; ++j)
			{
				var manifold = manifolds[ j ];
				
				
				
				
				var normalX = manifold.normal.x;
				var normalY = manifold.normal.y;
				
				
				var c = this.m_constraints[ count ];
				c.body1 = b1; 
				c.body2 = b2; 
				c.manifold = manifold; 
				
				c.normal.x = normalX;
				c.normal.y = normalY;
				c.pointCount = manifold.pointCount;
				c.friction = friction;
				c.restitution = restitution;
				
				for (var k = uint(0); k < c.pointCount; ++k)
				{
					var cp = manifold.points[ k ];
					var ccp = c.points[ k ];
					
					ccp.normalImpulse = cp.normalImpulse;
					ccp.tangentImpulse = cp.tangentImpulse;
					ccp.separation = cp.separation;
					ccp.positionImpulse = 0.0;
					
					ccp.localAnchor1.SetV(cp.localPoint1);
					ccp.localAnchor2.SetV(cp.localPoint2);
					
					var tX = NaN;
					var tY = NaN;
					
					
					tMat = b1.m_xf.R;
					var r1X = cp.localPoint1.x - b1.m_sweep.localCenter.x;
					var r1Y = cp.localPoint1.y - b1.m_sweep.localCenter.y;
					tX  = (tMat.col1.x * r1X + tMat.col2.x * r1Y);
					r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
					r1X = tX;
					ccp.r1.Set(r1X,r1Y);
					
					tMat = b2.m_xf.R;
					var r2X = cp.localPoint2.x - b2.m_sweep.localCenter.x;
					var r2Y = cp.localPoint2.y - b2.m_sweep.localCenter.y;
					tX  = (tMat.col1.x * r2X + tMat.col2.x * r2Y);
					r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
					r2X = tX;
					ccp.r2.Set(r2X,r2Y);
					
					var r1Sqr = r1X * r1X + r1Y * r1Y;
					var r2Sqr = r2X * r2X + r2Y * r2Y;
					
					
					var rn1 = r1X*normalX + r1Y*normalY;
					
					var rn2 = r2X*normalX + r2Y*normalY;
					var kNormal = b1.m_invMass + b2.m_invMass;
					kNormal += b1.m_invI * (r1Sqr - rn1 * rn1) + b2.m_invI * (r2Sqr - rn2 * rn2);
					
					ccp.normalMass = 1.0 / kNormal;
					
					var kEqualized = b1.m_mass * b1.m_invMass + b2.m_mass * b2.m_invMass;
					kEqualized += b1.m_mass * b1.m_invI * (r1Sqr - rn1 * rn1) + b2.m_mass * b2.m_invI * (r2Sqr - rn2 * rn2);
					
					ccp.equalizedMass = 1.0 / kEqualized;
					
					
					var tangentX = normalY
					var tangentY = -normalX;
					
					
					var rt1 = r1X*tangentX + r1Y*tangentY;
					
					var rt2 = r2X*tangentX + r2Y*tangentY;
					var kTangent = b1.m_invMass + b2.m_invMass;
					kTangent += b1.m_invI * (r1Sqr - rt1 * rt1) + b2.m_invI * (r2Sqr - rt2 * rt2);
					
					ccp.tangentMass = 1.0 /  kTangent;
					
					
					ccp.velocityBias = 0.0;
					if (ccp.separation > 0.0)
					{
						ccp.velocityBias = -60.0 * ccp.separation; 
					}
					
					tX = v2X + (-w2*r2Y) - v1X - (-w1*r1Y);
					tY = v2Y + (w2*r2X) - v1Y - (w1*r1X);
					
					var vRel = c.normal.x*tX + c.normal.y*tY;
					if (vRel < -b2Settings.b2_velocityThreshold)
					{
						ccp.velocityBias += -c.restitution * vRel;
					}
				}
				
				++count;
			}
		}
		
		
	}
  InitVelocityConstraints(step) {
		var tVec = null;
		var tVec2 = null;
		var tMat = null;
		
		
		for (var i = int(0); i < this.m_constraintCount; ++i)
		{
			var c = this.m_constraints[ i ];
			
			var b1 = c.body1;
			var b2 = c.body2;
			var invMass1 = b1.m_invMass;
			var invI1 = b1.m_invI;
			var invMass2 = b2.m_invMass;
			var invI2 = b2.m_invI;
			
			var normalX = c.normal.x;
			var normalY = c.normal.y;
			
			var tangentX = normalY;
			var tangentY = -normalX;
			
			var tX = NaN;
			
			var j = 0;
			var tCount = 0;
			if (step.warmStarting)
			{
				tCount = c.pointCount;
				for (j = 0; j < tCount; ++j)
				{
					var ccp = c.points[ j ];
					ccp.normalImpulse *= step.dtRatio;
					ccp.tangentImpulse *= step.dtRatio;
					
					var PX = ccp.normalImpulse * normalX + ccp.tangentImpulse * tangentX;
					var PY = ccp.normalImpulse * normalY + ccp.tangentImpulse * tangentY;
					
					
					b1.m_angularVelocity -= invI1 * (ccp.r1.x * PY - ccp.r1.y * PX);
					
					b1.m_linearVelocity.x -= invMass1 * PX;
					b1.m_linearVelocity.y -= invMass1 * PY;
					
					b2.m_angularVelocity += invI2 * (ccp.r2.x * PY - ccp.r2.y * PX);
					
					b2.m_linearVelocity.x += invMass2 * PX;
					b2.m_linearVelocity.y += invMass2 * PY;
				}
			}
			else{
				tCount = c.pointCount;
				for (j = 0; j < tCount; ++j)
				{
					var ccp2 = c.points[ j ];
					ccp2.normalImpulse = 0.0;
					ccp2.tangentImpulse = 0.0;
				}
			}
		}
	}
  SolveVelocityConstraints() {
		var j = 0;
		var ccp = null;
		var r1X = NaN;
		var r1Y = NaN;
		var r2X = NaN;
		var r2Y = NaN;
		var dvX = NaN;
		var dvY = NaN;
		var vn = NaN;
		var vt = NaN;
		var lambda_n = NaN;
		var lambda_t = NaN;
		var newImpulse_n = NaN;
		var newImpulse_t = NaN;
		var PX = NaN;
		var PY = NaN;
		
		var tMat = null;
		var tVec = null;
		
		for (var i = int(0); i < this.m_constraintCount; ++i)
		{
			var c = this.m_constraints[ i ];
			var b1 = c.body1;
			var b2 = c.body2;
			var w1 = b1.m_angularVelocity;
			var w2 = b2.m_angularVelocity;
			var v1 = b1.m_linearVelocity;
			var v2 = b2.m_linearVelocity;
			
			var invMass1 = b1.m_invMass;
			var invI1 = b1.m_invI;
			var invMass2 = b2.m_invMass;
			var invI2 = b2.m_invI;
			
			var normalX = c.normal.x;
			var normalY = c.normal.y;
			
			var tangentX = normalY;
			var tangentY = -normalX;
			var friction = c.friction;
			
			var tX = NaN;
			
			var tCount = int(c.pointCount);
			for (j = 0; j < tCount; ++j)
			{
				ccp = c.points[ j ];
				
				
				
				dvX = v2.x + (-w2 * ccp.r2.y) - v1.x - (-w1 * ccp.r1.y);
				dvY = v2.y + (w2 * ccp.r2.x) - v1.y - (w1 * ccp.r1.x);
				
				
				
				vn = dvX * normalX + dvY * normalY;
				lambda_n = -ccp.normalMass * (vn - ccp.velocityBias);
				
				
				vt = dvX*tangentX + dvY*tangentY;
				lambda_t = ccp.tangentMass * (-vt);
				
				
				newImpulse_n = b2Math.b2Max(ccp.normalImpulse + lambda_n, 0.0);
				lambda_n = newImpulse_n - ccp.normalImpulse;
				
				
				var maxFriction = friction * ccp.normalImpulse;
				newImpulse_t = b2Math.b2Clamp(ccp.tangentImpulse + lambda_t, -maxFriction, maxFriction);
				lambda_t = newImpulse_t - ccp.tangentImpulse;
				
				
				
				PX = lambda_n * normalX + lambda_t * tangentX;
				PY = lambda_n * normalY + lambda_t * tangentY;
				
				
				v1.x -= invMass1 * PX;
				v1.y -= invMass1 * PY;
				w1 -= invI1 * (ccp.r1.x * PY - ccp.r1.y * PX);
				
				
				v2.x += invMass2 * PX;
				v2.y += invMass2 * PY;
				w2 += invI2 * (ccp.r2.x * PY - ccp.r2.y * PX);
				
				ccp.normalImpulse = newImpulse_n;
				ccp.tangentImpulse = newImpulse_t;
			}
			
			
			
			
			
			
			b1.m_angularVelocity = w1;
			b2.m_angularVelocity = w2;
		}
	}
  FinalizeVelocityConstraints() {
		for (var i = int(0); i < this.m_constraintCount; ++i)
		{
			var c = this.m_constraints[ i ];
			var m = c.manifold;
			
			for (var j = int(0); j < c.pointCount; ++j)
			{
				var point1 = m.points[j];
				var point2 = c.points[j];
				point1.normalImpulse = point2.normalImpulse;
				point1.tangentImpulse = point2.tangentImpulse;
			}
		}
	}
  SolvePositionConstraints(baumgarte) {
		var minSeparation = 0.0;
		
		var tMat = null;
		var tVec = null;
		
		for (var i = int(0); i < this.m_constraintCount; ++i)
		{
			var c = this.m_constraints[ i ];
			var b1 = c.body1;
			var b2 = c.body2;
			var b1_sweep_c = b1.m_sweep.c;
			var b1_sweep_a = b1.m_sweep.a;
			var b2_sweep_c = b2.m_sweep.c;
			var b2_sweep_a = b2.m_sweep.a;
			
			var invMass1 = b1.m_mass * b1.m_invMass;
			var invI1 = b1.m_mass * b1.m_invI;
			var invMass2 = b2.m_mass * b2.m_invMass;
			var invI2 = b2.m_mass * b2.m_invI;
			
			var normalX = c.normal.x;
			var normalY = c.normal.y;
			
			
			var tCount = int(c.pointCount);
			for (var j = int(0); j < tCount; ++j)
			{
				var ccp = c.points[ j ];
				
				
				tMat = b1.m_xf.R;
				tVec = b1.m_sweep.localCenter;
				var r1X = ccp.localAnchor1.x - tVec.x;
				var r1Y = ccp.localAnchor1.y - tVec.y;
				tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
				r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
				r1X = tX;
				
				
				tMat = b2.m_xf.R;
				tVec = b2.m_sweep.localCenter;
				var r2X = ccp.localAnchor2.x - tVec.x;
				var r2Y = ccp.localAnchor2.y - tVec.y;
				var tX = (tMat.col1.x * r2X + tMat.col2.x * r2Y);
				r2Y = 			 (tMat.col1.y * r2X + tMat.col2.y * r2Y);
				r2X = tX;
				
				
				var p1X = b1_sweep_c.x + r1X;
				var p1Y = b1_sweep_c.y + r1Y;
				
				
				var p2X = b2_sweep_c.x + r2X;
				var p2Y = b2_sweep_c.y + r2Y;
				
				
				var dpX = p2X - p1X;
				var dpY = p2Y - p1Y;
				
				
				
				var separation = (dpX*normalX + dpY*normalY) + ccp.separation;
				
				
				minSeparation = b2Math.b2Min(minSeparation, separation);
				
				
				var C = baumgarte * b2Math.b2Clamp(separation + b2Settings.b2_linearSlop, -b2Settings.b2_maxLinearCorrection, 0.0);
				
				
				var dImpulse = -ccp.equalizedMass * C;
				
				
				var impulse0 = ccp.positionImpulse;
				ccp.positionImpulse = b2Math.b2Max(impulse0 + dImpulse, 0.0);
				dImpulse = ccp.positionImpulse - impulse0;
				
				
				var impulseX = dImpulse * normalX;
				var impulseY = dImpulse * normalY;
				
				
				b1_sweep_c.x -= invMass1 * impulseX;
				b1_sweep_c.y -= invMass1 * impulseY;
				b1_sweep_a -= invI1 * (r1X * impulseY - r1Y * impulseX);
				b1.m_sweep.a = b1_sweep_a;
				b1.SynchronizeTransform();
				
				
				b2_sweep_c.x += invMass2 * impulseX;
				b2_sweep_c.y += invMass2 * impulseY;
				b2_sweep_a += invI2 * (r2X * impulseY - r2Y * impulseX);
				b2.m_sweep.a = b2_sweep_a;
				b2.SynchronizeTransform();
			}
			
			
			
		}
		
		
		
		return minSeparation >= -1.5 * b2Settings.b2_linearSlop;
	}
}
class b2DestructionListener {
  SayGoodbyeJoint(joint) {}
  SayGoodbyeShape(shape) {}
}
class b2Distance {
  static ProcessTwo(x1, x2, p1s, p2s, points) {
	var points_0 = points[0];
	var points_1 = points[1];
	var p1s_0 = p1s[0];
	var p1s_1 = p1s[1];
	var p2s_0 = p2s[0];
	var p2s_1 = p2s[1];
	
	
	
	var rX = -points_1.x;
	var rY = -points_1.y;
	
	var dX = points_0.x - points_1.x;
	var dY = points_0.y - points_1.y;
	
	var length = Math.sqrt(dX*dX + dY*dY);
	dX /= length;
	dY /= length;
	
	
	var lambda = rX * dX + rY * dY;
	if (lambda <= 0.0 || length < Number.MIN_VALUE)
	{
		
		
		x1.SetV(p1s_1);
		
		x2.SetV(p2s_1);
		
		p1s_0.SetV(p1s_1);
		
		p2s_0.SetV(p2s_1);
		points_0.SetV(points_1);
		return 1;
	}

	
	lambda /= length;
	
	x1.x = p1s_1.x + lambda * (p1s_0.x - p1s_1.x);
	x1.y = p1s_1.y + lambda * (p1s_0.y - p1s_1.y);
	
	x2.x = p2s_1.x + lambda * (p2s_0.x - p2s_1.x);
	x2.y = p2s_1.y + lambda * (p2s_0.y - p2s_1.y);
	return 2;
}
  static ProcessThree(x1, x2, p1s, p2s, points) {
	var points_0 = points[0];
	var points_1 = points[1];
	var points_2 = points[2];
	var p1s_0 = p1s[0];
	var p1s_1 = p1s[1];
	var p1s_2 = p1s[2];
	var p2s_0 = p2s[0];
	var p2s_1 = p2s[1];
	var p2s_2 = p2s[2];
	
	
	var aX = points_0.x;
	var aY = points_0.y;
	
	var bX = points_1.x;
	var bY = points_1.y;
	
	var cX = points_2.x;
	var cY = points_2.y;

	
	var abX = bX - aX;
	var abY = bY - aY;
	
	var acX = cX - aX;
	var acY = cY - aY;
	
	var bcX = cX - bX;
	var bcY = cY - bY;

	
	var sn = -(aX * abX + aY * abY);
	var sd = (bX * abX + bY * abY);
	
	var tn = -(aX * acX + aY * acY);
	var td = (cX * acX + cY * acY);
	
	var un = -(bX * bcX + bY * bcY);
	var ud = (cX * bcX + cY * bcY);

	
	if (td <= 0.0 && ud <= 0.0)
	{
		
		
		x1.SetV(p1s_2);
		
		x2.SetV(p2s_2);
		
		p1s_0.SetV(p1s_2);
		
		p2s_0.SetV(p2s_2);
		points_0.SetV(points_2);
		return 1;
	}

	
	
	

	
	var n = abX * acY - abY * acX;

	
	
	var vc = n * (aX * bY - aY * bX); 
	
	var lambda = NaN;
	
	
	
	var va = n * (bX * cY - bY * cX); 
	if (va <= 0.0 && un >= 0.0 && ud >= 0.0 && (un+ud) > 0.0)
	{
		
		
		
		lambda = un / (un + ud);
		
		x1.x = p1s_1.x + lambda * (p1s_2.x - p1s_1.x);
		x1.y = p1s_1.y + lambda * (p1s_2.y - p1s_1.y);
		
		x2.x = p2s_1.x + lambda * (p2s_2.x - p2s_1.x);
		x2.y = p2s_1.y + lambda * (p2s_2.y - p2s_1.y);
		
		p1s_0.SetV(p1s_2);
		
		p2s_0.SetV(p2s_2);
		
		points_0.SetV(points_2);
		return 2;
	}

	
	
	var vb = n * (cX * aY - cY * aX);
	if (vb <= 0.0 && tn >= 0.0 && td >= 0.0 && (tn+td) > 0.0)
	{
		
		
		
		lambda = tn / (tn + td);
		
		x1.x = p1s_0.x + lambda * (p1s_2.x - p1s_0.x);
		x1.y = p1s_0.y + lambda * (p1s_2.y - p1s_0.y);
		
		x2.x = p2s_0.x + lambda * (p2s_2.x - p2s_0.x);
		x2.y = p2s_0.y + lambda * (p2s_2.y - p2s_0.y);
		
		p1s_1.SetV(p1s_2);
		
		p2s_1.SetV(p2s_2);
		
		points_1.SetV(points_2);
		return 2;
	}

	
	
	var denom = va + vb + vc;
	
	denom = 1.0 / denom;
	
	var u = va * denom;
	
	var v = vb * denom;
	
	var w = 1.0 - u - v;
	
	x1.x = u * p1s_0.x + v * p1s_1.x + w * p1s_2.x;
	x1.y = u * p1s_0.y + v * p1s_1.y + w * p1s_2.y;
	
	x2.x = u * p2s_0.x + v * p2s_1.x + w * p2s_2.x;
	x2.y = u * p2s_0.y + v * p2s_1.y + w * p2s_2.y;
	return 3;
}
  static InPoints(w, points, pointCount) {pointCount = int(pointCount);
	var k_tolerance = 100.0 * Number.MIN_VALUE;
	for (var i = int(0); i < pointCount; ++i)
	{
		var points_i = points[i];
		
		var dX = Math.abs(w.x - points_i.x);
		var dY = Math.abs(w.y - points_i.y);
		
		var mX = Math.max(Math.abs(w.x), Math.abs(points_i.x));
		var mY = Math.max(Math.abs(w.y), Math.abs(points_i.y));
		
		if (dX < k_tolerance * (mX + 1.0) &&
			dY < k_tolerance * (mY + 1.0)){
			return true;
		}
	}

	return false;
}
  static DistanceGeneric(x1, x2, shape1, xf1, shape2, xf2) {
	var tVec = null;
	
	
	var p1s = b2Distance.s_p1s;
	var p2s = b2Distance.s_p2s;
	
	var points = b2Distance.s_points;
	
	var pointCount = int(0);

	
	x1.SetV(shape1.GetFirstVertex(xf1));
	
	x2.SetV(shape2.GetFirstVertex(xf2));

	var vSqr = 0.0;
	var maxIterations = int(20);
	for (var iter = int(0); iter < maxIterations; ++iter)
	{
		
		var vX = x2.x - x1.x;
		var vY = x2.y - x1.y;
		
		var w1 = shape1.Support(xf1, vX, vY);
		
		var w2 = shape2.Support(xf2, -vX, -vY);
		
		vSqr = (vX*vX + vY*vY);
		
		var wX = w2.x - w1.x;
		var wY = w2.y - w1.y;
		
		var vw = (vX*wX + vY*wY);
		
		if (vSqr - (vX * wX + vY * wY) <= 0.01 * vSqr) 
		{
			if (pointCount == 0)
			{
				
				x1.SetV(w1);
				
				x2.SetV(w2);
			}
			b2Distance.g_GJK_Iterations = iter;
			return Math.sqrt(vSqr);
		}
		
		switch (pointCount)
		{
		case 0:
			
			tVec = p1s[0];
			tVec.SetV(w1);
			
			tVec = p2s[0];
			tVec.SetV(w2);
			
			tVec = points[0];
			tVec.x = wX;
			tVec.y = wY;
			
			x1.SetV(p1s[0]);
			
			x2.SetV(p2s[0]);
			++pointCount;
			break;
			
		case 1:
			
			tVec = p1s[1];
			tVec.SetV(w1);
			
			tVec = p2s[1];
			tVec.SetV(w2);
			
			tVec = points[1];
			tVec.x = wX;
			tVec.y = wY;
			pointCount = b2Distance.ProcessTwo(x1, x2, p1s, p2s, points);
			break;
			
		case 2:
			
			tVec = p1s[2];
			tVec.SetV(w1);
			
			tVec = p2s[2];
			tVec.SetV(w2);
			
			tVec = points[2];
			tVec.x = wX;
			tVec.y = wY;
			pointCount = b2Distance.ProcessThree(x1, x2, p1s, p2s, points);
			break;
		}
		
		
		if (pointCount == 3)
		{
			b2Distance.g_GJK_Iterations = iter;
			return 0.0;
		}
		
		
		var maxSqr = -Number.MAX_VALUE;
		for (var i = int(0); i < pointCount; ++i)
		{
			
			tVec = points[i];
			maxSqr = b2Math.b2Max(maxSqr, (tVec.x*tVec.x + tVec.y*tVec.y));
		}
		
		if (pointCount == 3 || vSqr <= 100.0 * Number.MIN_VALUE * maxSqr)
		{
			b2Distance.g_GJK_Iterations = iter;
			
			vX = x2.x - x1.x;
			vY = x2.y - x1.y;
			
			vSqr = (vX*vX + vY*vY);
			return Math.sqrt(vSqr);
		}
	}

	b2Distance.g_GJK_Iterations = maxIterations;
	return Math.sqrt(vSqr);
}
  static DistanceCC(x1, x2, circle1, xf1, circle2, xf2) {
	var tMat = null;
	var tVec = null;
	
	tMat = xf1.R;
	tVec = circle1.m_localPosition;
	var p1X = xf1.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
	var p1Y = xf1.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
	
	tMat = xf2.R;
	tVec = circle2.m_localPosition;
	var p2X = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
	var p2Y = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);

	
	var dX = p2X - p1X;
	var dY = p2Y - p1Y;
	var dSqr = (dX*dX + dY*dY);
	var r1 = circle1.m_radius - b2Settings.b2_toiSlop;
	var r2 = circle2.m_radius - b2Settings.b2_toiSlop;
	var r = r1 + r2;
	if (dSqr > r * r)
	{
		
		var dLen = Math.sqrt(dX*dX + dY*dY);
		dX /= dLen;
		dY /= dLen;
		var distance = dLen - r;
		
		x1.x = p1X + r1 * dX;
		x1.y = p1Y + r1 * dY;
		
		x2.x = p2X - r2 * dX;
		x2.y = p2Y - r2 * dY;
		return distance;
	}
	else if (dSqr > Number.MIN_VALUE * Number.MIN_VALUE)
	{
		
		dLen = Math.sqrt(dX*dX + dY*dY);
		dX /= dLen;
		dY /= dLen;
		
		x1.x = p1X + r1 * dX;
		x1.y = p1Y + r1 * dY;
		
		x2.x = x1.x;
		x2.y = x1.y;
		return 0.0;
	}

	
	x1.x = p1X;
	x1.y = p1Y;
	
	x2.x = x1.x;
	x2.y = x1.y;
	return 0.0;
}
  static DistancePC(x1, x2, polygon, xf1, circle, xf2) {
	
	var tMat = null;
	var tVec = null;
	
	var point = b2Distance.gPoint;
	
	tVec = circle.m_localPosition;
	tMat = xf2.R;
	point.p.x = xf2.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
	point.p.y = xf2.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);

	
	var distance = b2Distance.DistanceGeneric(x1, x2, polygon, xf1, point, b2Math.b2XForm_identity);

	var r = circle.m_radius - b2Settings.b2_toiSlop;

	if (distance > r)
	{
		distance -= r;
		
		var dX = x2.x - x1.x;
		var dY = x2.y - x1.y;
		
		var dLen = Math.sqrt(dX*dX + dY*dY);
		dX /= dLen;
		dY /= dLen;
		
		x2.x -= r * dX;
		x2.y -= r * dY;
	}
	else
	{
		distance = 0.0;
		
		x2.x = x1.x;
		x2.y = x1.y;
	}
	
	return distance;
}
  static Distance(x1, x2, shape1, xf1, shape2, xf2) {
	
	var type1 = int(shape1.m_type);
	
	var type2 = int(shape2.m_type);

	if (type1 == b2Shape.e_circleShape && type2 == b2Shape.e_circleShape)
	{
		
		return b2Distance.DistanceCC(x1, x2, shape1, xf1, shape2, xf2);
	}
	
	if (type1 == b2Shape.e_polygonShape && type2 == b2Shape.e_circleShape)
	{
		
		return b2Distance.DistancePC(x1, x2, shape1, xf1, shape2, xf2);
	}

	if (type1 == b2Shape.e_circleShape && type2 == b2Shape.e_polygonShape)
	{
		return b2Distance.DistancePC(x2, x1, shape2, xf2, shape1, xf1);
	}

	if (type1 == b2Shape.e_polygonShape && type2 == b2Shape.e_polygonShape)
	{
		return b2Distance.DistanceGeneric(x1, x2, shape1, xf1, shape2, xf2);
	}
	
	return 0.0;
}
}
class b2Joint {
  m_type = 0;
  m_prev = null;
  m_next = null;
  m_node1 = new b2JointEdge();
  m_node2 = new b2JointEdge();
  m_body1 = null;
  m_body2 = null;
  m_inv_dt = NaN;
  m_islandFlag = false;
  m_collideConnected = false;
  m_userData = undefined;
  GetType() {
		return this.m_type;
	}
  GetAnchor1() {return null}
  GetAnchor2() {return null}
  GetReactionForce() {return null}
  GetReactionTorque() {return 0.0}
  GetBody1() {
		return this.m_body1;
	}
  GetBody2() {
		return this.m_body2;
	}
  GetNext() {
		return this.m_next;
	}
  GetUserData() {
		return this.m_userData;
	}
  SetUserData(data) {
		this.m_userData = data;
	}
  static Create(def, allocator) {
		var joint = null;
		
		switch (def.type)
		{
		case b2Joint.e_distanceJoint:
			{
				
				joint = new b2DistanceJoint(def);
			}
			break;
		
		case b2Joint.e_mouseJoint:
			{
				
				joint = new b2MouseJoint(def);
			}
			break;
		
		case b2Joint.e_prismaticJoint:
			{
				
				joint = new b2PrismaticJoint(def);
			}
			break;
		
		case b2Joint.e_revoluteJoint:
			{
				
				joint = new b2RevoluteJoint(def);
			}
			break;
		
		case b2Joint.e_pulleyJoint:
			{
				
				joint = new b2PulleyJoint(def);
			}
			break;
		
		case b2Joint.e_gearJoint:
			{
				
				joint = new b2GearJoint(def);
			}
			break;
		
		default:
			
			break;
		}
		
		return joint;
	}
  static Destroy(joint, allocator) {
		
	}
  constructor(def) {
		this.m_type = def.type;
		this.m_prev = null;
		this.m_next = null;
		this.m_body1 = def.body1;
		this.m_body2 = def.body2;
		this.m_collideConnected = def.collideConnected;
		this.m_islandFlag = false;
		this.m_userData = def.userData;
	}
  InitVelocityConstraints(step) {}
  SolveVelocityConstraints(step) {}
  InitPositionConstraints() {}
  SolvePositionConstraints() {return false}
}
class b2DistanceJoint extends b2Joint {
  m_rope = false;
  m_act = true;
  m_localAnchor1 = new b2Vec2();
  m_localAnchor2 = new b2Vec2();
  m_u = new b2Vec2();
  m_frequencyHz = NaN;
  m_dampingRatio = NaN;
  m_gamma = NaN;
  m_bias = NaN;
  m_impulse = NaN;
  m_mass = NaN;
  m_length = NaN;
  constructor(def) {
		super(def);
		
		var tMat = null;
		var tX = NaN;
		var tY = NaN;
		
		this.m_localAnchor1.SetV(def.localAnchor1);
		
		this.m_localAnchor2.SetV(def.localAnchor2);
		
		this.m_length = def.length;
		this.m_frequencyHz = def.frequencyHz;
		this.m_dampingRatio = def.dampingRatio;
		this.m_impulse = 0.0;
		this.m_gamma = 0.0;
		this.m_bias = 0.0;
		this.m_inv_dt = 0.0;
	}
  InitVelocityConstraints(step) {
		
		var tMat = null;
		var tX = NaN;
		
		this.m_inv_dt = step.inv_dt;

		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		this.m_u.x = b2.m_sweep.c.x + r2X - b1.m_sweep.c.x - r1X;
		this.m_u.y = b2.m_sweep.c.y + r2Y - b1.m_sweep.c.y - r1Y;
		
		
		
		var length = Math.sqrt(this.m_u.x*this.m_u.x + this.m_u.y*this.m_u.y);
		this.m_act = !this.m_rope || length > this.m_length;
		if (!this.m_act) { this.m_impulse = 0.0; this.m_gamma = 0.0; this.m_bias = 0.0; this.m_mass = 0.0; this.m_u.SetZero(); return; }
		if (length > b2Settings.b2_linearSlop)
		{
			
			this.m_u.Multiply( 1.0 / length );
		}
		else
		{
			this.m_u.SetZero();
		}
		
		
		var cr1u = (r1X * this.m_u.y - r1Y * this.m_u.x);
		
		var cr2u = (r2X * this.m_u.y - r2Y * this.m_u.x);
		
		var invMass = b1.m_invMass + b1.m_invI * cr1u * cr1u + b2.m_invMass + b2.m_invI * cr2u * cr2u;
		
		this.m_mass = 1.0 / invMass;
		
		if (this.m_frequencyHz > 0.0)
		{
			var C = length - this.m_length;
	
			
			var omega = 2.0 * Math.PI * this.m_frequencyHz;
	
			
			var d = 2.0 * this.m_mass * this.m_dampingRatio * omega;
	
			
			var k = this.m_mass * omega * omega;
	
			
			this.m_gamma = 1.0 / (step.dt * (d + step.dt * k));
			this.m_bias = C * step.dt * k * this.m_gamma;
	
			this.m_mass = 1.0 / (invMass + this.m_gamma);
		}
		
		if (step.warmStarting)
		{
			this.m_impulse *= step.dtRatio;
			
			var PX = this.m_impulse * this.m_u.x;
			var PY = this.m_impulse * this.m_u.y;
			
			b1.m_linearVelocity.x -= b1.m_invMass * PX;
			b1.m_linearVelocity.y -= b1.m_invMass * PY;
			
			b1.m_angularVelocity -= b1.m_invI * (r1X * PY - r1Y * PX);
			
			b2.m_linearVelocity.x += b2.m_invMass * PX;
			b2.m_linearVelocity.y += b2.m_invMass * PY;
			
			b2.m_angularVelocity += b2.m_invI * (r2X * PY - r2Y * PX);
		}
		else
		{
			this.m_impulse = 0.0;
		}
	}
  SolveVelocityConstraints(step) {
		
		var tMat = null;
		
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		var tX = (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		
		var v1X = b1.m_linearVelocity.x + (-b1.m_angularVelocity * r1Y);
		var v1Y = b1.m_linearVelocity.y + (b1.m_angularVelocity * r1X);
		
		var v2X = b2.m_linearVelocity.x + (-b2.m_angularVelocity * r2Y);
		var v2Y = b2.m_linearVelocity.y + (b2.m_angularVelocity * r2X);
		
		if (!this.m_act) return;
		var Cdot = (this.m_u.x * (v2X - v1X) + this.m_u.y * (v2Y - v1Y));
		
		var impulse = -this.m_mass * (Cdot + this.m_bias + this.m_gamma * this.m_impulse);
		this.m_impulse += impulse;
		
		
		var PX = impulse * this.m_u.x;
		var PY = impulse * this.m_u.y;
		
		b1.m_linearVelocity.x -= b1.m_invMass * PX;
		b1.m_linearVelocity.y -= b1.m_invMass * PY;
		
		b1.m_angularVelocity -= b1.m_invI * (r1X * PY - r1Y * PX);
		
		b2.m_linearVelocity.x += b2.m_invMass * PX;
		b2.m_linearVelocity.y += b2.m_invMass * PY;
		
		b2.m_angularVelocity += b2.m_invI * (r2X * PY - r2Y * PX);
	}
  SolvePositionConstraints() {
		
		var tMat = null;
		
		if (this.m_frequencyHz > 0.0)
		{
			return true;
		}
		
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		var tX = (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		var dX = b2.m_sweep.c.x + r2X - b1.m_sweep.c.x - r1X;
		var dY = b2.m_sweep.c.y + r2Y - b1.m_sweep.c.y - r1Y;
		
		
		var length = Math.sqrt(dX*dX + dY*dY);
		if (this.m_rope && length <= this.m_length) return true;
		dX /= length;
		dY /= length;
		
		var C = length - this.m_length;
		C = b2Math.b2Clamp(C, -b2Settings.b2_maxLinearCorrection, b2Settings.b2_maxLinearCorrection);
		
		var impulse = -this.m_mass * C;
		
		this.m_u.Set(dX, dY);
		
		var PX = impulse * this.m_u.x;
		var PY = impulse * this.m_u.y;
		
		
		b1.m_sweep.c.x -= b1.m_invMass * PX;
		b1.m_sweep.c.y -= b1.m_invMass * PY;
		
		b1.m_sweep.a -= b1.m_invI * (r1X * PY - r1Y * PX);
		
		b2.m_sweep.c.x += b2.m_invMass * PX;
		b2.m_sweep.c.y += b2.m_invMass * PY;
		
		b2.m_sweep.a += b2.m_invI * (r2X * PY - r2Y * PX);
		
		b1.SynchronizeTransform();
		b2.SynchronizeTransform();
		
		return b2Math.b2Abs(C) < b2Settings.b2_linearSlop;
		
	}
  GetAnchor1() {
		return this.m_body1.GetWorldPoint(this.m_localAnchor1);
	}
  GetAnchor2() {
		return this.m_body2.GetWorldPoint(this.m_localAnchor2);
	}
  GetReactionForce() {
		
		var F = new b2Vec2();
		F.SetV(this.m_u);
		F.Multiply(this.m_inv_dt * this.m_impulse);
		return F;
	}
  GetReactionTorque() {
		
		return 0.0;
	}
}
class b2JointDef {
  type = 0;
  userData = undefined;
  body1 = null;
  body2 = null;
  collideConnected = false;
  constructor() {
		this.type = b2Joint.e_unknownJoint;
		this.userData = null;
		this.body1 = null;
		this.body2 = null;
		this.collideConnected = false;
	}
}
class b2DistanceJointDef extends b2JointDef {
  localAnchor1 = new b2Vec2();
  localAnchor2 = new b2Vec2();
  length = NaN;
  frequencyHz = NaN;
  dampingRatio = NaN;
  constructor() {super();

		this.type = b2Joint.e_distanceJoint;
		
		
		this.length = 1.0;
		this.frequencyHz = 0.0;
		this.dampingRatio = 0.0;
	}
  Initialize(b1, b2, anchor1, anchor2) {
		this.body1 = b1;
		this.body2 = b2;
		this.localAnchor1.SetV( this.body1.GetLocalPoint(anchor1));
		this.localAnchor2.SetV( this.body2.GetLocalPoint(anchor2));
		var dX = anchor2.x - anchor1.x;
		var dY = anchor2.y - anchor1.y;
		this.length = Math.sqrt(dX*dX + dY*dY);
		this.frequencyHz = 0.0;
		this.dampingRatio = 0.0;
	}
}
class b2FilterData {
  categoryBits = uint(0x0001);
  maskBits = uint(0xFFFF);
  groupIndex = int(0);
  Copy() {
		var copy = new b2FilterData();
		copy.categoryBits = this.categoryBits;
		copy.maskBits = this.maskBits;
		copy.groupIndex = this.groupIndex;
		return copy;
	}
}
class b2Island {
  m_allocator = undefined;
  m_listener = null;
  m_bodies = null;
  m_contacts = null;
  m_joints = null;
  m_bodyCount = 0;
  m_jointCount = 0;
  m_contactCount = 0;
  m_bodyCapacity = 0;
  m_contactCapacity = 0;
  m_jointCapacity = 0;
  m_positionIterationCount = 0;
  constructor(bodyCapacity, contactCapacity, jointCapacity, allocator, listener) {bodyCapacity = int(bodyCapacity);contactCapacity = int(contactCapacity);jointCapacity = int(jointCapacity);
		var i = 0;
		
		this.m_bodyCapacity = bodyCapacity;
		this.m_contactCapacity = contactCapacity;
		this.m_jointCapacity	 = jointCapacity;
		this.m_bodyCount = 0;
		this.m_contactCount = 0;
		this.m_jointCount = 0;
		
		this.m_allocator = allocator;
		this.m_listener = listener;
		
		
		this.m_bodies = new Array(bodyCapacity);
		for (i = 0; i < bodyCapacity; i++)
			this.m_bodies[i] = null;
		
		
		this.m_contacts = new Array(contactCapacity);
		for (i = 0; i < contactCapacity; i++)
			this.m_contacts[i] = null;
		
		
		this.m_joints = new Array(jointCapacity);
		for (i = 0; i < jointCapacity; i++)
			this.m_joints[i] = null;
		
		this.m_positionIterationCount = 0;
		
	}
  Clear() {
		this.m_bodyCount = 0;
		this.m_contactCount = 0;
		this.m_jointCount = 0;
	}
  Solve(step, gravity, correctPositions, allowSleep) {
		var i = 0;
		var b = null;
		var joint = null;
		
		
		for (i = 0; i < this.m_bodyCount; ++i)
		{
			b = this.m_bodies[i];
			
			if (b.IsStatic())
				continue;
			
			
			
			b.m_linearVelocity.x += step.dt * (gravity.x * b.gsx + b.m_invMass * b.m_force.x);
			b.m_linearVelocity.y += step.dt * (gravity.y * b.gsy + b.m_invMass * b.m_force.y);
			b.m_angularVelocity += step.dt * b.m_invI * b.m_torque;
			
			
			b.m_force.SetZero();
			b.m_torque = 0.0;
			
			
			
			
			
			
			
			
			b.m_linearVelocity.Multiply( b2Math.b2Clamp(1.0 - step.dt * b.m_linearDamping, 0.0, 1.0) );
			b.m_angularVelocity *= b2Math.b2Clamp(1.0 - step.dt * b.m_angularDamping, 0.0, 1.0);
			
			
			
			if ((b.m_linearVelocity.LengthSquared()) > b2Settings.b2_maxLinearVelocitySquared)
			{
				b.m_linearVelocity.Normalize();
				b.m_linearVelocity.x *= b2Settings.b2_maxLinearVelocity;
				b.m_linearVelocity.y *= b2Settings.b2_maxLinearVelocity;
			}
			
			if (b.m_angularVelocity * b.m_angularVelocity > b2Settings.b2_maxAngularVelocitySquared)
			{
				if (b.m_angularVelocity < 0.0)
				{
					b.m_angularVelocity = -b2Settings.b2_maxAngularVelocity;
				}
				else
				{
					b.m_angularVelocity = b2Settings.b2_maxAngularVelocity;
				}
			}
		}
		
		var contactSolver = new b2ContactSolver(step, this.m_contacts, this.m_contactCount, this.m_allocator);
		
		
		contactSolver.InitVelocityConstraints(step);
		
		for (i = 0; i < this.m_jointCount; ++i)
		{
			joint = this.m_joints[i];
			joint.InitVelocityConstraints(step);
		}
		
		
		for (i = 0; i < step.maxIterations; ++i)
		{
			contactSolver.SolveVelocityConstraints();
			
			for (var j = int(0); j < this.m_jointCount; ++j)
			{
				joint = this.m_joints[j];
				joint.SolveVelocityConstraints(step);
			}
		}
		
		
		contactSolver.FinalizeVelocityConstraints();
		
		
		for (i = 0; i < this.m_bodyCount; ++i)
		{
			b = this.m_bodies[i];
			
			if (b.IsStatic())
				continue;
			
			
			b.m_sweep.c0.SetV(b.m_sweep.c);
			b.m_sweep.a0 = b.m_sweep.a;
			
			
			
			b.m_sweep.c.x += step.dt * b.m_linearVelocity.x;
			b.m_sweep.c.y += step.dt * b.m_linearVelocity.y;
			b.m_sweep.a += step.dt * b.m_angularVelocity;
			
			
			b.SynchronizeTransform();
			
			
		}
		
		if (correctPositions)
		{
			
			
			for (i = 0; i < this.m_jointCount; ++i)
			{
				joint = this.m_joints[i];
				joint.InitPositionConstraints();
			}
			
			
			for (this.m_positionIterationCount = 0; this.m_positionIterationCount < step.maxIterations; ++this.m_positionIterationCount)
			{
				var contactsOkay = contactSolver.SolvePositionConstraints(b2Settings.b2_contactBaumgarte);
				
				var jointsOkay = true;
				for (i = 0; i < this.m_jointCount; ++i)
				{
					joint = this.m_joints[i];
					var jointOkay = joint.SolvePositionConstraints();
					jointsOkay = jointsOkay && jointOkay;
				}
				
				if (contactsOkay && jointsOkay)
				{
					break;
				}
			}
		}
		
		this.Report(contactSolver.m_constraints);
		
		if (allowSleep){
			
			var minSleepTime = Number.MAX_VALUE;
			
			var linTolSqr = b2Settings.b2_linearSleepTolerance * b2Settings.b2_linearSleepTolerance;
			var angTolSqr = b2Settings.b2_angularSleepTolerance * b2Settings.b2_angularSleepTolerance;
			
			for (i = 0; i < this.m_bodyCount; ++i)
			{
				b = this.m_bodies[i];
				if (b.m_invMass == 0.0)
				{
					continue;
				}
				
				if ((b.m_flags & b2Body.e_allowSleepFlag) == 0)
				{
					b.m_sleepTime = 0.0;
					minSleepTime = 0.0;
				}
				
				if ((b.m_flags & b2Body.e_allowSleepFlag) == 0 ||
					b.m_angularVelocity * b.m_angularVelocity > angTolSqr ||
					b2Math.b2Dot(b.m_linearVelocity, b.m_linearVelocity) > linTolSqr)
				{
					b.m_sleepTime = 0.0;
					minSleepTime = 0.0;
				}
				else
				{
					b.m_sleepTime += step.dt;
					minSleepTime = b2Math.b2Min(minSleepTime, b.m_sleepTime);
				}
			}
			
			if (minSleepTime >= b2Settings.b2_timeToSleep)
			{
				for (i = 0; i < this.m_bodyCount; ++i)
				{
					b = this.m_bodies[i];
					b.m_flags |= b2Body.e_sleepFlag;
					b.m_linearVelocity.SetZero();
					b.m_angularVelocity = 0.0;
				}
			}
		}
	}
  SolveTOI(subStep) {
		var i = 0;
		var contactSolver = new b2ContactSolver(subStep, this.m_contacts, this.m_contactCount, this.m_allocator);
		
		
		
		
		for (i = 0; i < subStep.maxIterations; ++i)
		{
			contactSolver.SolveVelocityConstraints();
		}
		
		
		
		
		
		for (i = 0; i < this.m_bodyCount; ++i)
		{
			var b = this.m_bodies[i];
			
			if (b.IsStatic())
				continue;
			
			
			b.m_sweep.c0.SetV(b.m_sweep.c);
			b.m_sweep.a0 = b.m_sweep.a;
			
			
			b.m_sweep.c.x += subStep.dt * b.m_linearVelocity.x;
			b.m_sweep.c.y += subStep.dt * b.m_linearVelocity.y;
			b.m_sweep.a += subStep.dt * b.m_angularVelocity;
			
			
			b.SynchronizeTransform();
			
			
		}
		
		
		var k_toiBaumgarte = 0.75;
		for (i = 0; i < subStep.maxIterations; ++i)
		{
			var contactsOkay = contactSolver.SolvePositionConstraints(k_toiBaumgarte);
			if (contactsOkay)
			{
				break;
			}
		}
		
		this.Report(contactSolver.m_constraints);
	}
  Report(constraints) {
		var tMat = null;
		var tVec = null;
		if (this.m_listener == null)
		{
			return;
		}
		
		for (var i = int(0); i < this.m_contactCount; ++i)
		{
			var c = this.m_contacts[i];
			var cc = constraints[ i ];
			var cr = b2Island.s_reportCR;
			cr.shape1 = c.m_shape1;
			cr.shape2 = c.m_shape2;
			var b1 = cr.shape1.m_body;
			var manifoldCount = int(c.m_manifoldCount);
			var manifolds = c.GetManifolds();
			for (var j = int(0); j < manifoldCount; ++j)
			{
				var manifold = manifolds[ j ];
				cr.normal.SetV( manifold.normal );
				for (var k = int(0); k < manifold.pointCount; ++k)
				{
					var point = manifold.points[ k ];
					var ccp = cc.points[ k ];
					cr.position = b1.GetWorldPoint(point.localPoint1);
					
					
					
					cr.normalImpulse = ccp.normalImpulse;
					cr.tangentImpulse = ccp.tangentImpulse;
					cr.id.key = point.id.key;
					
					this.m_listener.Result(cr);
				}
			}
		}
	}
  AddBody(body) {
		
		this.m_bodies[this.m_bodyCount++] = body;
	}
  AddContact(contact) {
		
		this.m_contacts[this.m_contactCount++] = contact;
	}
  AddJoint(joint) {
		
		this.m_joints[this.m_jointCount++] = joint;
	}
}
class b2Jacobian {
  linear1 = new b2Vec2();
  angular1 = NaN;
  linear2 = new b2Vec2();
  angular2 = NaN;
  SetZero() {
		this.linear1.SetZero(); this.angular1 = 0.0;
		this.linear2.SetZero(); this.angular2 = 0.0;
	}
  Set(x1, a1, x2, a2) {
		this.linear1.SetV(x1); this.angular1 = a1;
		this.linear2.SetV(x2); this.angular2 = a2;
	}
  Compute(x1, a1, x2, a2) {
		
		
		return (this.linear1.x*x1.x + this.linear1.y*x1.y) + this.angular1 * a1 + (this.linear2.x*x2.x + this.linear2.y*x2.y) + this.angular2 * a2;
	}
}
class b2JointEdge {
  other = null;
  joint = null;
  prev = null;
  next = null;
}
class b2Manifold {
  points = null;
  normal = null;
  pointCount = int(0);
  constructor() {
		this.points = new Array(b2Settings.b2_maxManifoldPoints);
		for (var i = int(0); i < b2Settings.b2_maxManifoldPoints; i++){
			this.points[i] = new b2ManifoldPoint();
		}
		this.normal = new b2Vec2();
	}
  Reset() {
		for (var i = int(0); i < b2Settings.b2_maxManifoldPoints; i++){
			(this.points[i]).Reset();
		}
		this.normal.SetZero();
		this.pointCount = 0;
	}
  Set(m) {
		this.pointCount = m.pointCount;
		for (var i = int(0); i < b2Settings.b2_maxManifoldPoints; i++){
			(this.points[i]).Set(m.points[i]);
		}
		this.normal.SetV(m.normal);
	}
}
class b2ManifoldPoint {
  localPoint1 = new b2Vec2();
  localPoint2 = new b2Vec2();
  separation = NaN;
  normalImpulse = NaN;
  tangentImpulse = NaN;
  id = new b2ContactID();
  Reset() {
		this.localPoint1.SetZero();
		this.localPoint2.SetZero();
		this.separation = 0.0;
		this.normalImpulse = 0.0;
		this.tangentImpulse = 0.0;
		this.id.key = 0;
	}
  Set(m) {
		this.localPoint1.SetV(m.localPoint1);
		this.localPoint2.SetV(m.localPoint2);
		this.separation = m.separation;
		this.normalImpulse = m.normalImpulse;
		this.tangentImpulse = m.tangentImpulse;
		this.id.key = m.id.key;
	}
}
class b2MassData {
  mass = 0.0;
  center = new b2Vec2(0,0);
  I = 0.0;
}
class b2Mat22 {
  col1 = new b2Vec2();
  col2 = new b2Vec2();
  constructor(angle =0, c1 =null, c2 =null) {
		if (c1!=null && c2!=null){
			this.col1.SetV(c1);
			this.col2.SetV(c2);
		}
		else{
			var c = Math.cos(angle);
			var s = Math.sin(angle);
			this.col1.x = c; this.col2.x = -s;
			this.col1.y = s; this.col2.y = c;
		}
	}
  Set(angle) {
		var c = Math.cos(angle);
		var s = Math.sin(angle);
		this.col1.x = c; this.col2.x = -s;
		this.col1.y = s; this.col2.y = c;
	}
  SetVV(c1, c2) {
		this.col1.SetV(c1);
		this.col2.SetV(c2);
	}
  Copy() {
		return new b2Mat22(0, this.col1, this.col2);
	}
  SetM(m) {
		this.col1.SetV(m.col1);
		this.col2.SetV(m.col2);
	}
  AddM(m) {
		this.col1.x += m.col1.x;
		this.col1.y += m.col1.y;
		this.col2.x += m.col2.x;
		this.col2.y += m.col2.y;
	}
  SetIdentity() {
		this.col1.x = 1.0; this.col2.x = 0.0;
		this.col1.y = 0.0; this.col2.y = 1.0;
	}
  SetZero() {
		this.col1.x = 0.0; this.col2.x = 0.0;
		this.col1.y = 0.0; this.col2.y = 0.0;
	}
  GetAngle() {
		return Math.atan2(this.col1.y, this.col1.x);
	}
  Invert(out) {
		var a = this.col1.x; 
		var b = this.col2.x; 
		var c = this.col1.y; 
		var d = this.col2.y;
		
		var det = a * d - b * c;
		
		det = 1.0 / det;
		out.col1.x =  det * d;	out.col2.x = -det * b;
		out.col1.y = -det * c;	out.col2.y =  det * a;
		return out;
	}
  Solve(out, bX, bY) {
		
		var a11 = this.col1.x;
		var a12 = this.col2.x;
		var a21 = this.col1.y;
		var a22 = this.col2.y;
		
		var det = a11 * a22 - a12 * a21;
		
		det = 1.0 / det;
		out.x = det * (a22 * bX - a12 * bY);
		out.y = det * (a11 * bY - a21 * bX);
		
		return out;
	}
  Abs() {
		this.col1.Abs();
		this.col2.Abs();
	}
}
class b2Math {
  static b2IsValid(x) {
		return isFinite(x);
	}
  static b2Dot(a, b) {
		return a.x * b.x + a.y * b.y;
	}
  static b2CrossVV(a, b) {
		return a.x * b.y - a.y * b.x;
	}
  static b2CrossVF(a, s) {
		var v = new b2Vec2(s * a.y, -s * a.x);
		return v;
	}
  static b2CrossFV(s, a) {
		var v = new b2Vec2(-s * a.y, s * a.x);
		return v;
	}
  static b2MulMV(A, v) {
		
		
		var u = new b2Vec2(A.col1.x * v.x + A.col2.x * v.y, A.col1.y * v.x + A.col2.y * v.y);
		return u;
	}
  static b2MulTMV(A, v) {
		
		
		var u = new b2Vec2(b2Math.b2Dot(v, A.col1), b2Math.b2Dot(v, A.col2));
		return u;
	}
  static b2MulX(T, v) {
		var a = b2Math.b2MulMV(T.R, v);
		a.x += T.position.x;
		a.y += T.position.y;
		
		return a;
	}
  static b2MulXT(T, v) {
		var a = b2Math.SubtractVV(v, T.position);
		
		var tX = (a.x * T.R.col1.x + a.y * T.R.col1.y );
		a.y = (a.x * T.R.col2.x + a.y * T.R.col2.y );
		a.x = tX;
		return a;
	}
  static AddVV(a, b) {
		var v = new b2Vec2(a.x + b.x, a.y + b.y);
		return v;
	}
  static SubtractVV(a, b) {
		var v = new b2Vec2(a.x - b.x, a.y - b.y);
		return v;
	}
  static b2Distance(a, b) {
		var cX = a.x-b.x;
		var cY = a.y-b.y;
		return Math.sqrt(cX*cX + cY*cY);
	}
  static b2DistanceSquared(a, b) {
		var cX = a.x-b.x;
		var cY = a.y-b.y;
		return (cX*cX + cY*cY);
	}
  static MulFV(s, a) {
		var v = new b2Vec2(s * a.x, s * a.y);
		return v;
	}
  static AddMM(A, B) {
		var C = new b2Mat22(0, b2Math.AddVV(A.col1, B.col1), b2Math.AddVV(A.col2, B.col2));
		return C;
	}
  static b2MulMM(A, B) {
		var C = new b2Mat22(0, b2Math.b2MulMV(A, B.col1), b2Math.b2MulMV(A, B.col2));
		return C;
	}
  static b2MulTMM(A, B) {
		var c1 = new b2Vec2(b2Math.b2Dot(A.col1, B.col1), b2Math.b2Dot(A.col2, B.col1));
		var c2 = new b2Vec2(b2Math.b2Dot(A.col1, B.col2), b2Math.b2Dot(A.col2, B.col2));
		var C = new b2Mat22(0, c1, c2);
		return C;
	}
  static b2Abs(a) {
		return a > 0.0 ? a : -a;
	}
  static b2AbsV(a) {
		var b = new b2Vec2(b2Math.b2Abs(a.x), b2Math.b2Abs(a.y));
		return b;
	}
  static b2AbsM(A) {
		var B = new b2Mat22(0, b2Math.b2AbsV(A.col1), b2Math.b2AbsV(A.col2));
		return B;
	}
  static b2Min(a, b) {
		return a < b ? a : b;
	}
  static b2MinV(a, b) {
		var c = new b2Vec2(b2Math.b2Min(a.x, b.x), b2Math.b2Min(a.y, b.y));
		return c;
	}
  static b2Max(a, b) {
		return a > b ? a : b;
	}
  static b2MaxV(a, b) {
		var c = new b2Vec2(b2Math.b2Max(a.x, b.x), b2Math.b2Max(a.y, b.y));
		return c;
	}
  static b2Clamp(a, low, high) {
		return b2Math.b2Max(low, b2Math.b2Min(a, high));
	}
  static b2ClampV(a, low, high) {
		return b2Math.b2MaxV(low, b2Math.b2MinV(a, high));
	}
  static b2Swap(a, b) {
		var tmp = a[0];
		a[0] = b[0];
		b[0] = tmp;
	}
  static b2Random() {
		return Math.random() * 2 - 1;
	}
  static b2RandomRange(lo, hi) {
		var r = Math.random();
		r = (hi - lo) * r + lo;
		return r;
	}
  static b2NextPowerOfTwo(x) {x = uint(x);
		x |= (x >> 1) & 0x7FFFFFFF;
		x |= (x >> 2) & 0x3FFFFFFF;
		x |= (x >> 4) & 0x0FFFFFFF;
		x |= (x >> 8) & 0x00FFFFFF;
		x |= (x >> 16)& 0x0000FFFF;
		return x + 1;
	}
  static b2IsPowerOfTwo(x) {x = uint(x);
		var result = x > 0 && (x & (x - 1)) == 0;
		return result;
	}
}
class b2NullContact extends b2Contact {
  constructor() {super();
}
  Evaluate(l) {}
  GetManifolds() { return null; }
}
class b2OBB {
  R = new b2Mat22();
  center = new b2Vec2();
  extents = new b2Vec2();
}
class b2Pair {
  userData = null;
  proxyId1 = 0;
  proxyId2 = 0;
  next = 0;
  status = 0;
  SetBuffered() { this.status |= b2Pair.e_pairBuffered; }
  ClearBuffered() { this.status &= ~b2Pair.e_pairBuffered; }
  IsBuffered() { return (this.status & b2Pair.e_pairBuffered) == b2Pair.e_pairBuffered; }
  SetRemoved() { this.status |= b2Pair.e_pairRemoved; }
  ClearRemoved() { this.status &= ~b2Pair.e_pairRemoved; }
  IsRemoved() { return (this.status & b2Pair.e_pairRemoved) == b2Pair.e_pairRemoved; }
  SetFinal() { this.status |= b2Pair.e_pairFinal; }
  IsFinal() { return (this.status & b2Pair.e_pairFinal) == b2Pair.e_pairFinal; }
}
class b2PairManager {
  m_broadPhase = null;
  m_callback = null;
  m_pairs = null;
  m_freePair = 0;
  m_pairCount = 0;
  m_pairBuffer = null;
  m_pairBufferCount = 0;
  m_hashTable = null;
  constructor() {
		var i = 0;
		
		
		this.m_hashTable = new Array(b2Pair.b2_tableCapacity);
		for (i = 0; i < b2Pair.b2_tableCapacity; ++i)
		{
			this.m_hashTable[i] = b2Pair.b2_nullPair;
		}
		this.m_pairs = new Array(b2Settings.b2_maxPairs);
		for (i = 0; i < b2Settings.b2_maxPairs; ++i)
		{
			this.m_pairs[i] = new b2Pair();
		}
		this.m_pairBuffer = new Array(b2Settings.b2_maxPairs);
		for (i = 0; i < b2Settings.b2_maxPairs; ++i)
		{
			this.m_pairBuffer[i] = new b2BufferedPair();
		}
		
		for (i = 0; i < b2Settings.b2_maxPairs; ++i)
		{
			this.m_pairs[i].proxyId1 = b2Pair.b2_nullProxy;
			this.m_pairs[i].proxyId2 = b2Pair.b2_nullProxy;
			this.m_pairs[i].userData = null;
			this.m_pairs[i].status = 0;
			this.m_pairs[i].next = (i + 1);
		}
		this.m_pairs[int(b2Settings.b2_maxPairs-1)].next = b2Pair.b2_nullPair;
		this.m_pairCount = 0;
		this.m_pairBufferCount = 0;
	}
  Initialize(broadPhase, callback) {
		this.m_broadPhase = broadPhase;
		this.m_callback = callback;
	}
  AddBufferedPair(proxyId1, proxyId2) {proxyId1 = int(proxyId1);proxyId2 = int(proxyId2);
		var bufferedPair = null;
		
		
		
		var pair = this.AddPair(proxyId1, proxyId2);
		
		
		if (pair.IsBuffered() == false)
		{
			
			
			
			
			pair.SetBuffered();
			bufferedPair = this.m_pairBuffer[this.m_pairBufferCount];
			bufferedPair.proxyId1 = pair.proxyId1;
			bufferedPair.proxyId2 = pair.proxyId2;
			++this.m_pairBufferCount;
			
			
		}
		
		
		pair.ClearRemoved();
		
		if (b2BroadPhase.s_validate)
		{
			this.ValidateBuffer();
		}
	}
  RemoveBufferedPair(proxyId1, proxyId2) {proxyId1 = int(proxyId1);proxyId2 = int(proxyId2);
		var bufferedPair = null;
		
		
		
		
		var pair = this.Find(proxyId1, proxyId2);
		
		if (pair == null)
		{
			
			return;
		}
		
		
		if (pair.IsBuffered() == false)
		{
			
			
			
			pair.SetBuffered();
			bufferedPair = this.m_pairBuffer[this.m_pairBufferCount];
			bufferedPair.proxyId1 = pair.proxyId1;
			bufferedPair.proxyId2 = pair.proxyId2;
			++this.m_pairBufferCount;
			
			
		}
		
		pair.SetRemoved();
		
		if (b2BroadPhase.s_validate)
		{
			this.ValidateBuffer();
		}
	}
  Commit() {
		var bufferedPair = null;
		var i = 0;
		
		var removeCount = int(0);
		
		var proxies = this.m_broadPhase.m_proxyPool;
		
		for (i = 0; i < this.m_pairBufferCount; ++i)
		{
			bufferedPair = this.m_pairBuffer[i];
			var pair = this.Find(bufferedPair.proxyId1, bufferedPair.proxyId2);
			
			pair.ClearBuffered();
			
			
			
			var proxy1 = proxies[ pair.proxyId1 ];
			var proxy2 = proxies[ pair.proxyId2 ];
			
			
			
			
			if (pair.IsRemoved())
			{
				
				
				
				if (pair.IsFinal() == true)
				{
					this.m_callback.PairRemoved(proxy1.userData, proxy2.userData, pair.userData);
				}
				
				
				bufferedPair = this.m_pairBuffer[removeCount];
				bufferedPair.proxyId1 = pair.proxyId1;
				bufferedPair.proxyId2 = pair.proxyId2;
				++removeCount;
			}
			else
			{
				
				
				if (pair.IsFinal() == false)
				{
					pair.userData = this.m_callback.PairAdded(proxy1.userData, proxy2.userData);
					pair.SetFinal();
				}
			}
		}
		
		for (i = 0; i < removeCount; ++i)
		{
			bufferedPair = this.m_pairBuffer[i]
			this.RemovePair(bufferedPair.proxyId1, bufferedPair.proxyId2);
		}
		
		this.m_pairBufferCount = 0;
		
		if (b2BroadPhase.s_validate)
		{
			this.ValidateTable();
		}	
	}
  AddPair(proxyId1, proxyId2) {proxyId1 = uint(proxyId1);proxyId2 = uint(proxyId2);
		
		if (proxyId1 > proxyId2){
			var temp = uint(proxyId1);
			proxyId1 = proxyId2;
			proxyId2 = temp;
			
		}
		
		var hash = uint(b2PairManager.Hash(proxyId1, proxyId2) & b2Pair.b2_tableMask);
		
		
		var pair = pair = this.FindHash(proxyId1, proxyId2, hash);
		
		if (pair != null)
		{
			return pair;
		}
		
		
		
		var pIndex = uint(this.m_freePair);
		pair = this.m_pairs[pIndex];
		this.m_freePair = pair.next;
		
		pair.proxyId1 = proxyId1;
		pair.proxyId2 = proxyId2;
		pair.status = 0;
		pair.userData = null;
		pair.next = this.m_hashTable[hash];
		
		this.m_hashTable[hash] = pIndex;
		
		++this.m_pairCount;
		
		return pair;
	}
  RemovePair(proxyId1, proxyId2) {proxyId1 = uint(proxyId1);proxyId2 = uint(proxyId2);
		var pair = null;
		
		
		
		if (proxyId1 > proxyId2){
			var temp = uint(proxyId1);
			proxyId1 = proxyId2;
			proxyId2 = temp;
			
		}
		
		var hash = uint(b2PairManager.Hash(proxyId1, proxyId2) & b2Pair.b2_tableMask);
		
		var node = uint(this.m_hashTable[hash]);
		var pNode = null;
		
		while (node != b2Pair.b2_nullPair)
		{
			if (b2PairManager.Equals(this.m_pairs[node], proxyId1, proxyId2))
			{
				var index = uint(node);
				
				
				pair = this.m_pairs[node];
				if (pNode){
					pNode.next = pair.next;
				}
				else{
					this.m_hashTable[hash] = pair.next;
				}
				
				pair = this.m_pairs[ index ];
				var userData = pair.userData;
				
				
				pair.next = this.m_freePair;
				pair.proxyId1 = b2Pair.b2_nullProxy;
				pair.proxyId2 = b2Pair.b2_nullProxy;
				pair.userData = null;
				pair.status = 0;
				
				this.m_freePair = index;
				--this.m_pairCount;
				return userData;
			}
			else
			{
				
				pNode = this.m_pairs[node];
				node = pNode.next;
			}
		}
		
		
		return null;
	}
  Find(proxyId1, proxyId2) {proxyId1 = uint(proxyId1);proxyId2 = uint(proxyId2);
		
		if (proxyId1 > proxyId2){
			var temp = uint(proxyId1);
			proxyId1 = proxyId2;
			proxyId2 = temp;
			
		}
		
		var hash = uint(b2PairManager.Hash(proxyId1, proxyId2) & b2Pair.b2_tableMask);
		
		return this.FindHash(proxyId1, proxyId2, hash);
	}
  FindHash(proxyId1, proxyId2, hash) {proxyId1 = uint(proxyId1);proxyId2 = uint(proxyId2);hash = uint(hash);
		var pair = null;
		var index = uint(this.m_hashTable[hash]);
		
		pair = this.m_pairs[index];
		while( index != b2Pair.b2_nullPair && b2PairManager.Equals(pair, proxyId1, proxyId2) == false)
		{
			index = pair.next;
			pair = this.m_pairs[index];
		}
		
		if ( index == b2Pair.b2_nullPair )
		{
			return null;
		}
		
		
		
		return pair;
	}
  ValidateBuffer() {
		
	}
  ValidateTable() {
		
	}
  static Hash(proxyId1, proxyId2) {proxyId1 = uint(proxyId1);proxyId2 = uint(proxyId2);
		var key = uint(((proxyId2 << 16) & 0xffff0000) | proxyId1);
		key = ~key + ((key << 15) & 0xFFFF8000);
		key = key ^ ((key >> 12) & 0x000fffff);
		key = key + ((key << 2) & 0xFFFFFFFC);
		key = key ^ ((key >> 4) & 0x0fffffff);
		key = key * 2057;
		key = key ^ ((key >> 16) & 0x0000ffff);
		return key;
	}
  static Equals(pair, proxyId1, proxyId2) {proxyId1 = uint(proxyId1);proxyId2 = uint(proxyId2);
		return (pair.proxyId1 == proxyId1 && pair.proxyId2 == proxyId2);
	}
  static EqualsPair(pair1, pair2) {
		return pair1.proxyId1 == pair2.proxyId1 && pair1.proxyId2 == pair2.proxyId2;
	}
}
class b2Point {
  p = new b2Vec2();
  Support(xf, vX, vY) {
		return this.p;
	}
  GetFirstVertex(xf) {
		return this.p;
	}
}
class b2PolyAndCircleContact extends b2Contact {
  m_manifolds = [new b2Manifold()];
  m_manifold = null;
  m0 = new b2Manifold();
  static Create(shape1, shape2, allocator) {
		return new b2PolyAndCircleContact(shape1, shape2);
	}
  static Destroy(contact, allocator) {
	}
  constructor(shape1, shape2) {
		super(shape1, shape2);
		
		this.m_manifold = this.m_manifolds[0];
		
		b2Settings.b2Assert(this.m_shape1.m_type == b2Shape.e_polygonShape);
		b2Settings.b2Assert(this.m_shape2.m_type == b2Shape.e_circleShape);
		this.m_manifold.pointCount = 0;
		var point = this.m_manifold.points[0];
		point.normalImpulse = 0.0;
		point.tangentImpulse = 0.0;
	}
  Evaluate(listener) {
		var i = 0;
		var v1 = null;
		var v2 = null;
		var mp0 = null;
		
		var b1 = this.m_shape1.m_body;
		var b2 = this.m_shape2.m_body;
		
		
		
		
		this.m0.Set(this.m_manifold);
		
		b2Collision.b2CollidePolygonAndCircle(this.m_manifold, this.m_shape1, b1.m_xf, this.m_shape2, b2.m_xf);
		
		var persisted = [false, false];
		
		var cp = b2PolyAndCircleContact.s_evalCP;
		cp.shape1 = this.m_shape1;
		cp.shape2 = this.m_shape2;
		cp.friction = this.m_friction;
		cp.restitution = this.m_restitution;
		
		
		if (this.m_manifold.pointCount > 0)
		{
			
			
			for (i = 0; i < this.m_manifold.pointCount; ++i)
			{
				var mp = this.m_manifold.points[ i ];
				mp.normalImpulse = 0.0;
				mp.tangentImpulse = 0.0;
				var found = false;
				var idKey = uint(mp.id._key);
	
				for (var j = int(0); j < this.m0.pointCount; ++j)
				{
					if (persisted[j] == true)
					{
						continue;
					}
	
					mp0 = this.m0.points[ j ];
	
					if (mp0.id._key == idKey)
					{
						persisted[j] = true;
						mp.normalImpulse = mp0.normalImpulse;
						mp.tangentImpulse = mp0.tangentImpulse;
	
						
						found = true;
	
						
						if (listener != null)
						{
							cp.position = b1.GetWorldPoint(mp.localPoint1);
							v1 = b1.GetLinearVelocityFromLocalPoint(mp.localPoint1);
							v2 = b2.GetLinearVelocityFromLocalPoint(mp.localPoint2);
							cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
							cp.normal.SetV(this.m_manifold.normal);
							cp.separation = mp.separation;
							cp.id.key = idKey;
							listener.Persist(cp);
						}
						break;
					}
				}
	
				
				if (found == false && listener != null)
				{
					cp.position = b1.GetWorldPoint(mp.localPoint1);
					v1 = b1.GetLinearVelocityFromLocalPoint(mp.localPoint1);
					v2 = b2.GetLinearVelocityFromLocalPoint(mp.localPoint2);
					cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
					cp.normal.SetV(this.m_manifold.normal);
					cp.separation = mp.separation;
					cp.id.key = idKey;
					listener.Add(cp);
				}
			}
	
			this.m_manifoldCount = 1;
		}
		else
		{
			this.m_manifoldCount = 0;
		}
		
		if (listener == null)
		{
			return;
		}
		
		
		for (i = 0; i < this.m0.pointCount; ++i)
		{
			if (persisted[i])
			{
				continue;
			}
			
			mp0 = this.m0.points[ i ];
			cp.position = b1.GetWorldPoint(mp0.localPoint1);
			v1 = b1.GetLinearVelocityFromLocalPoint(mp0.localPoint1);
			v2 = b2.GetLinearVelocityFromLocalPoint(mp0.localPoint2);
			cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
			cp.normal.SetV(this.m0.normal);
			cp.separation = mp0.separation;
			cp.id.key = mp0.id._key;
			listener.Remove(cp);
		}
	}
  GetManifolds() {
		return this.m_manifolds;
	}
}
class b2PolygonContact extends b2Contact {
  m0 = new b2Manifold();
  m_manifolds = [new b2Manifold()];
  m_manifold = null;
  static Create(shape1, shape2, allocator) {
		
		return new b2PolygonContact(shape1, shape2);
	}
  static Destroy(contact, allocator) {
		
		
	}
  constructor(shape1, shape2) {
		super(shape1, shape2);
		this.m_manifold = this.m_manifolds[0];
		
		
		this.m_manifold.pointCount = 0;
	}
  Evaluate(listener) {
		var v1 = null;
		var v2 = null;
		var mp0 = null;
		
		var b1 = this.m_shape1.m_body;
		var b2 = this.m_shape2.m_body;
		
		var cp = null;
		var i = 0;
		
		
		
		
		this.m0.Set(this.m_manifold);
		
		b2Collision.b2CollidePolygons(this.m_manifold, this.m_shape1, b1.m_xf, this.m_shape2, b2.m_xf);
		var persisted = [false, false];
		
		cp = b2PolygonContact.s_evalCP;
		cp.shape1 = this.m_shape1;
		cp.shape2 = this.m_shape2;
		cp.friction = this.m_friction;
		cp.restitution = this.m_restitution;
		
		
		if (this.m_manifold.pointCount > 0)
		{
			
			
			
			for (i = 0; i < this.m_manifold.pointCount; ++i)
			{
				var mp = this.m_manifold.points[ i ];
				mp.normalImpulse = 0.0;
				mp.tangentImpulse = 0.0;
				var found = false;
				var idKey = uint(mp.id._key);
				
				for (var j = int(0); j < this.m0.pointCount; ++j)
				{
					if (persisted[j] == true)
					{
						continue;
					}
					
					mp0 = this.m0.points[ j ];
					
					if (mp0.id._key == idKey)
					{
						persisted[j] = true;
						mp.normalImpulse = mp0.normalImpulse;
						mp.tangentImpulse = mp0.tangentImpulse;
	
						
						found = true;
	
						
						if (listener != null)
						{
							cp.position = b1.GetWorldPoint(mp.localPoint1);
							v1 = b1.GetLinearVelocityFromLocalPoint(mp.localPoint1);
							v2 = b2.GetLinearVelocityFromLocalPoint(mp.localPoint2);
							cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
							cp.normal.SetV(this.m_manifold.normal);
							cp.separation = mp.separation;
							cp.id.key = idKey;
							listener.Persist(cp);
						}
						break;
					}
				}
				
				
				if (found == false && listener != null)
				{
					cp.position = b1.GetWorldPoint(mp.localPoint1);
					v1 = b1.GetLinearVelocityFromLocalPoint(mp.localPoint1);
					v2 = b2.GetLinearVelocityFromLocalPoint(mp.localPoint2);
					cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
					cp.normal.SetV(this.m_manifold.normal);
					cp.separation = mp.separation;
					cp.id.key = idKey;
					listener.Add(cp);
				}
			}
			
			this.m_manifoldCount = 1;
		}
		else
		{
			this.m_manifoldCount = 0;
		}
		
		if (listener == null)
		{
			return;
		}
		
		
		for (i = 0; i < this.m0.pointCount; ++i)
		{
			if (persisted[i])
			{
				continue;
			}
	
			mp0 = this.m0.points[ i ];
			cp.position = b1.GetWorldPoint(mp0.localPoint1);
			v1 = b1.GetLinearVelocityFromLocalPoint(mp0.localPoint1);
			v2 = b2.GetLinearVelocityFromLocalPoint(mp0.localPoint2);
			cp.velocity.Set(v2.x - v1.x, v2.y - v1.y);
			cp.normal.SetV(this.m0.normal);
			cp.separation = mp0.separation;
			cp.id.key = mp0.id._key;
			listener.Remove(cp);
		}
	}
  GetManifolds() {
		return this.m_manifolds;
	}
}
class b2PolygonDef extends b2ShapeDef {
  vertices = new Array(b2Settings.b2_maxPolygonVertices);
  vertexCount = 0;
  constructor() {super();

		this.type = b2Shape.e_polygonShape;
		this.vertexCount = 0;
		
		for (var i = int(0); i < b2Settings.b2_maxPolygonVertices; i++){
			this.vertices[i] = new b2Vec2();
		}
	}
  SetAsBox(hx, hy) {
		this.vertexCount = 4;
		this.vertices[0].Set(-hx, -hy);
		this.vertices[1].Set( hx, -hy);
		this.vertices[2].Set( hx,  hy);
		this.vertices[3].Set(-hx,  hy);
	}
  SetAsOrientedBox(hx, hy, center =null, angle =0.0) {
		
		{
			this.vertexCount = 4;
			this.vertices[0].Set(-hx, -hy);
			this.vertices[1].Set( hx, -hy);
			this.vertices[2].Set( hx,  hy);
			this.vertices[3].Set(-hx,  hy);
		}
		
		if (center){
			
			
			var xfPosition = center;
			
			var xfR = b2PolygonDef.s_mat;
			xfR.Set(angle);
			
			for (var i = int(0); i < this.vertexCount; ++i)
			{
				
				
				center = this.vertices[i];
				hx = xfPosition.x + (xfR.col1.x * center.x + xfR.col2.x * center.y)
				center.y = xfPosition.y + (xfR.col1.y * center.x + xfR.col2.y * center.y)
				center.x = hx;
			}
		}
	}
}
class b2PolygonShape extends b2Shape {
  s_supportVec = new b2Vec2();
  m_centroid = null;
  m_obb = new b2OBB();
  m_vertices = new Array(b2Settings.b2_maxPolygonVertices);
  m_normals = new Array(b2Settings.b2_maxPolygonVertices);
  m_coreVertices = new Array(b2Settings.b2_maxPolygonVertices);
  m_vertexCount = 0;
  TestPoint(xf, p) {
		var tVec = null;
		
		
		var tMat = xf.R;
		var tX = p.x - xf.position.x;
		var tY = p.y - xf.position.y;
		var pLocalX = (tX*tMat.col1.x + tY*tMat.col1.y);
		var pLocalY = (tX*tMat.col2.x + tY*tMat.col2.y);
		
		for (var i = int(0); i < this.m_vertexCount; ++i)
		{
			
			tVec = this.m_vertices[i];
			tX = pLocalX - tVec.x;
			tY = pLocalY - tVec.y;
			tVec = this.m_normals[i];
			var dot = (tVec.x * tX + tVec.y * tY);
			if (dot > 0.0)
			{
				return false;
			}
		}
		
		return true;
	}
  TestSegment(xf, lambda, normal, segment, maxLambda) {
		var lower = 0.0;
		var upper = maxLambda;
		
		var tX = NaN;
		var tY = NaN;
		var tMat = null;
		var tVec = null;
		
		
		tX = segment.p1.x - xf.position.x;
		tY = segment.p1.y - xf.position.y;
		tMat = xf.R;
		var p1X = (tX * tMat.col1.x + tY * tMat.col1.y);
		var p1Y = (tX * tMat.col2.x + tY * tMat.col2.y);
		
		tX = segment.p2.x - xf.position.x;
		tY = segment.p2.y - xf.position.y;
		tMat = xf.R;
		var p2X = (tX * tMat.col1.x + tY * tMat.col1.y);
		var p2Y = (tX * tMat.col2.x + tY * tMat.col2.y);
		
		var dX = p2X - p1X;
		var dY = p2Y - p1Y;
		var index = int(-1);
		
		for (var i = int(0); i < this.m_vertexCount; ++i)
		{
			
			
			
			
			
			tVec = this.m_vertices[i];
			tX = tVec.x - p1X;
			tY = tVec.y - p1Y;
			tVec = this.m_normals[i];
			var numerator = (tVec.x*tX + tVec.y*tY);
			
			var denominator = (tVec.x*dX + tVec.y*dY);
			
			
			
			
			
			
			if (denominator < 0.0 && numerator < lower * denominator)
			{
				
				
				lower = numerator / denominator;
				index = i;
			}
			else if (denominator > 0.0 && numerator < upper * denominator)
			{
				
				
				upper = numerator / denominator;
			}
			
			if (upper < lower)
			{
				return false;
			}
		}
		
		
		
		if (index >= 0)
		{
			
			lambda[0] = lower;
			
			tMat = xf.R;
			tVec = this.m_normals[index];
			normal.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
			normal.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
			return true;
		}
		
		return false;
	}
  ComputeAABB(aabb, xf) {
		var tMat = null;
		var tVec = null;
		
		var R = b2PolygonShape.s_computeMat;
		
		tMat = xf.R;
		tVec = this.m_obb.R.col1;
		
		R.col1.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		R.col1.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		tVec = this.m_obb.R.col2;
		
		R.col2.x = (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		R.col2.y = (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		
		R.Abs();
		var absR = R;
		
		tVec = this.m_obb.extents;
		var hX = (absR.col1.x * tVec.x + absR.col2.x * tVec.y);
		var hY = (absR.col1.y * tVec.x + absR.col2.y * tVec.y);
		
		tMat = xf.R;
		tVec = this.m_obb.center;
		var positionX = xf.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		var positionY = xf.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		
		aabb.lowerBound.Set(positionX - hX, positionY - hY);
		
		aabb.upperBound.Set(positionX + hX, positionY + hY);
	}
  ComputeSweptAABB(aabb, transform1, transform2) {
		
		var aabb1 = b2PolygonShape.s_sweptAABB1;
		var aabb2 = b2PolygonShape.s_sweptAABB2;
		this.ComputeAABB(aabb1, transform1);
		this.ComputeAABB(aabb2, transform2);
		
		aabb.lowerBound.Set((aabb1.lowerBound.x < aabb2.lowerBound.x ? aabb1.lowerBound.x : aabb2.lowerBound.x),
							(aabb1.lowerBound.y < aabb2.lowerBound.y ? aabb1.lowerBound.y : aabb2.lowerBound.y));
		
		aabb.upperBound.Set((aabb1.upperBound.x > aabb2.upperBound.x ? aabb1.upperBound.x : aabb2.upperBound.x),
							(aabb1.upperBound.y > aabb2.upperBound.y ? aabb1.upperBound.y : aabb2.upperBound.y));
	}
  ComputeMass(massData) {
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		
		var centerX = 0.0;
		var centerY = 0.0;
		var area = 0.0;
		var I = 0.0;
		
		
		
		
		var p1X = 0.0;
		var p1Y = 0.0;
		
		
		var k_inv3 = 1.0 / 3.0;
		
		for (var i = int(0); i < this.m_vertexCount; ++i)
		{
			
			
			
			
			var p2 = this.m_vertices[i];
			
			var p3 = i + 1 < this.m_vertexCount ? this.m_vertices[int(i+1)] : this.m_vertices[0];
			
			
			var e1X = p2.x - p1X;
			var e1Y = p2.y - p1Y;
			
			var e2X = p3.x - p1X;
			var e2Y = p3.y - p1Y;
			
			
			var D = e1X * e2Y - e1Y * e2X;
			
			
			var triangleArea = 0.5 * D;
			area += triangleArea;
			
			
			
			centerX += triangleArea * k_inv3 * (p1X + p2.x + p3.x);
			centerY += triangleArea * k_inv3 * (p1Y + p2.y + p3.y);
			
			
			var px = p1X;
			var py = p1Y;
			
			var ex1 = e1X;
			var ey1 = e1Y;
			
			var ex2 = e2X;
			var ey2 = e2Y;
			
			
			var intx2 = k_inv3 * (0.25 * (ex1*ex1 + ex2*ex1 + ex2*ex2) + (px*ex1 + px*ex2)) + 0.5*px*px;
			
			var inty2 = k_inv3 * (0.25 * (ey1*ey1 + ey2*ey1 + ey2*ey2) + (py*ey1 + py*ey2)) + 0.5*py*py;
			
			I += D * (intx2 + inty2);
		}
		
		
		massData.mass = this.m_density * area;
		
		
		
		
		centerX *= 1.0 / area;
		centerY *= 1.0 / area;
		
		massData.center.Set(centerX, centerY);
		
		
		massData.I = this.m_density * I;
	}
  GetOBB() {
		return this.m_obb;
	}
  GetCentroid() {
		return this.m_centroid;
	}
  GetVertexCount() {
		return this.m_vertexCount;
	}
  GetVertices() {
		return this.m_vertices;
	}
  GetCoreVertices() {
		return this.m_coreVertices;
	}
  GetNormals() {
		return this.m_normals;
	}
  GetFirstVertex(xf) {
		return b2Math.b2MulX(xf, this.m_coreVertices[0]);
	}
  Centroid(xf) {
		return b2Math.b2MulX(xf, this.m_centroid);
	}
  Support(xf, dX, dY) {
		var tVec = null;
		
		var tMat = null;
		
		tMat = xf.R;
		var dLocalX = (dX * tMat.col1.x + dY * tMat.col1.y);
		var dLocalY = (dX * tMat.col2.x + dY * tMat.col2.y);
		
		var bestIndex = int(0);
		
		tVec = this.m_coreVertices[0];
		var bestValue = (tVec.x*dLocalX + tVec.y*dLocalY);
		for (var i = int(1); i < this.m_vertexCount; ++i)
		{
			
			tVec = this.m_coreVertices[i];
			var value = (tVec.x*dLocalX + tVec.y*dLocalY);
			if (value > bestValue)
			{
				bestIndex = i;
				bestValue = value;
			}
		}
		
		
		tMat = xf.R;
		tVec = this.m_coreVertices[bestIndex];
		this.s_supportVec.x = xf.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
		this.s_supportVec.y = xf.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
		return this.s_supportVec;
		
	}
  constructor(def) {
		super(def);
		
		
		this.m_type = b2Shape.e_polygonShape;
		var poly = def;
		
		
		this.m_vertexCount = poly.vertexCount;
		
		
		var i = 0;
		var i1 = int(i);
		var i2 = int(i);
		
		
		for (i = 0; i < this.m_vertexCount; ++i)
		{
			this.m_vertices[i] = poly.vertices[i].Copy();
		}
		
		
		for (i = 0; i < this.m_vertexCount; ++i)
		{
			i1 = i;
			i2 = i + 1 < this.m_vertexCount ? i + 1 : 0;
			
			var edgeX = this.m_vertices[i2].x - this.m_vertices[i1].x;
			var edgeY = this.m_vertices[i2].y - this.m_vertices[i1].y;
			
			
			var len = Math.sqrt(edgeX*edgeX + edgeY*edgeY);
			
			this.m_normals[i] = new b2Vec2(edgeY/len, -edgeX/len);
		}
		
		
		
		
		this.m_centroid = b2PolygonShape.ComputeCentroid(poly.vertices, poly.vertexCount);
		
		
		b2PolygonShape.ComputeOBB(this.m_obb, this.m_vertices, this.m_vertexCount);
		
		
		
		for (i = 0; i < this.m_vertexCount; ++i)
		{
			i1 = i - 1 >= 0 ? i - 1 : this.m_vertexCount - 1;
			i2 = i;
			
			
			var n1X = this.m_normals[i1].x;
			var n1Y = this.m_normals[i1].y;
			
			var n2X = this.m_normals[i2].x;
			var n2Y = this.m_normals[i2].y;
			
			var vX = this.m_vertices[i].x - this.m_centroid.x;
			var vY = this.m_vertices[i].y - this.m_centroid.y;
			
			
			var dX = (n1X*vX + n1Y*vY) - b2Settings.b2_toiSlop;
			var dY = (n2X*vX + n2Y*vY) - b2Settings.b2_toiSlop;
			
			
			
			
			
			
			
			
			
			
			
			
			var det = 1.0/(n1X * n2Y - n1Y * n2X);
			
			this.m_coreVertices[i] = new b2Vec2(	det * (n2Y * dX - n1Y * dY) + this.m_centroid.x, 
											det * (n1X * dY - n2X * dX) + this.m_centroid.y);
		}
	}
  UpdateSweepRadius(center) {
		var tVec = null;
		
		
		
		this.m_sweepRadius = 0.0;
		for (var i = int(0); i < this.m_vertexCount; ++i)
		{
			
			tVec = this.m_coreVertices[i];
			var dX = tVec.x - center.x;
			var dY = tVec.y - center.y;
			dX = Math.sqrt(dX*dX + dY*dY);
			
			if (dX > this.m_sweepRadius) this.m_sweepRadius = dX;
		}
	}
  static ComputeCentroid(vs, count) {count = int(count);
		
		
		
		var c = new b2Vec2();
		var area = 0.0;
		
		
		
		
		var p1X = 0.0;
		var p1Y = 0.0;
	
		
		var inv3 = 1.0 / 3.0;
		
		for (var i = int(0); i < count; ++i)
		{
			
			
				
			
			var p2 = vs[i];
			
			var p3 = i + 1 < count ? vs[int(i+1)] : vs[0];
			
			
			var e1X = p2.x - p1X;
			var e1Y = p2.y - p1Y;
			
			var e2X = p3.x - p1X;
			var e2Y = p3.y - p1Y;
			
			
			var D = (e1X * e2Y - e1Y * e2X);
			
			
			var triangleArea = 0.5 * D;
			area += triangleArea;
			
			
			
			c.x += triangleArea * inv3 * (p1X + p2.x + p3.x);
			c.y += triangleArea * inv3 * (p1Y + p2.y + p3.y);
		}
		
		
		
		
		c.x *= 1.0 / area;
		c.y *= 1.0 / area;
		return c;
	}
  static ComputeOBB(obb, vs, count) {count = int(count);
		var i = 0;
		
		var p = new Array(b2Settings.b2_maxPolygonVertices + 1);
		for (i = 0; i < count; ++i)
		{
			p[i] = vs[i];
		}
		p[count] = p[0];
		
		var minArea = Number.MAX_VALUE;
		
		for (i = 1; i <= count; ++i)
		{
			var root = p[int(i-1)];
			
			var uxX = p[i].x - root.x;
			var uxY = p[i].y - root.y;
			
			var length = Math.sqrt(uxX*uxX + uxY*uxY);
			uxX /= length;
			uxY /= length;
			
			
			var uyX = -uxY;
			var uyY = uxX;
			
			var lowerX = Number.MAX_VALUE;
			var lowerY = Number.MAX_VALUE;
			
			var upperX = -Number.MAX_VALUE;
			var upperY = -Number.MAX_VALUE;
			
			for (var j = int(0); j < count; ++j)
			{
				
				var dX = p[j].x - root.x;
				var dY = p[j].y - root.y;
				
				
				var rX = (uxX*dX + uxY*dY);
				
				var rY = (uyX*dX + uyY*dY);
				
				if (rX < lowerX) lowerX = rX;
				if (rY < lowerY) lowerY = rY;
				
				if (rX > upperX) upperX = rX;
				if (rY > upperY) upperY = rY;
			}
			
			var area = (upperX - lowerX) * (upperY - lowerY);
			if (area < 0.95 * minArea)
			{
				minArea = area;
				
				obb.R.col1.x = uxX;
				obb.R.col1.y = uxY;
				
				obb.R.col2.x = uyX;
				obb.R.col2.y = uyY;
				
				var centerX = 0.5 * (lowerX + upperX);
				var centerY = 0.5 * (lowerY + upperY);
				
				var tMat = obb.R;
				obb.center.x = root.x + (tMat.col1.x * centerX + tMat.col2.x * centerY);
				obb.center.y = root.y + (tMat.col1.y * centerX + tMat.col2.y * centerY);
				
				obb.extents.x = 0.5 * (upperX - lowerX);
				obb.extents.y = 0.5 * (upperY - lowerY);
			}
		}
		
		
	}
}
class b2PrismaticJoint extends b2Joint {
  m_localAnchor1 = new b2Vec2();
  m_localAnchor2 = new b2Vec2();
  m_localXAxis1 = new b2Vec2();
  m_localYAxis1 = new b2Vec2();
  m_refAngle = NaN;
  m_linearJacobian = new b2Jacobian();
  m_linearMass = NaN;
  m_force = NaN;
  m_angularMass = NaN;
  m_torque = NaN;
  m_motorJacobian = new b2Jacobian();
  m_motorMass = NaN;
  m_motorForce = NaN;
  m_limitForce = NaN;
  m_limitPositionImpulse = NaN;
  m_lowerTranslation = NaN;
  m_upperTranslation = NaN;
  m_maxMotorForce = NaN;
  m_motorSpeed = NaN;
  m_enableLimit = false;
  m_enableMotor = false;
  m_limitState = 0;
  GetAnchor1() {
		return this.m_body1.GetWorldPoint(this.m_localAnchor1);
	}
  GetAnchor2() {
		return this.m_body2.GetWorldPoint(this.m_localAnchor2);
	}
  GetReactionForce() {
		var tMat = this.m_body1.m_xf.R;
		
		var ax1X = this.m_limitForce* (tMat.col1.x * this.m_localXAxis1.x + tMat.col2.x * this.m_localXAxis1.y);
		var ax1Y = this.m_limitForce* (tMat.col1.y * this.m_localXAxis1.x + tMat.col2.y * this.m_localXAxis1.y);
		
		var ay1X = this.m_force* (tMat.col1.x * this.m_localYAxis1.x + tMat.col2.x * this.m_localYAxis1.y);
		var ay1Y = this.m_force* (tMat.col1.y * this.m_localYAxis1.x + tMat.col2.y * this.m_localYAxis1.y);
		
		
		return new b2Vec2( this.m_limitForce*ax1X + this.m_force*ay1X,  this.m_limitForce*ax1Y + this.m_force*ay1Y);
	}
  GetReactionTorque() {
		return this.m_torque;
	}
  GetJointTranslation() {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		
		var p1 = b1.GetWorldPoint(this.m_localAnchor1);
		var p2 = b2.GetWorldPoint(this.m_localAnchor2);
		
		var dX = p2.x - p1.x;
		var dY = p2.y - p1.y;
		
		var axis = b1.GetWorldVector(this.m_localXAxis1);
		
		
		var translation = axis.x*dX + axis.y*dY;
		return translation;
	}
  GetJointSpeed() {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		var tX = (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		var p1X = b1.m_sweep.c.x + r1X;
		var p1Y = b1.m_sweep.c.y + r1Y;
		
		var p2X = b2.m_sweep.c.x + r2X;
		var p2Y = b2.m_sweep.c.y + r2Y;
		
		var dX = p2X - p1X;
		var dY = p2Y - p1Y;
		
		var axis = b1.GetWorldVector(this.m_localXAxis1);
		
		var v1 = b1.m_linearVelocity;
		var v2 = b2.m_linearVelocity;
		var w1 = b1.m_angularVelocity;
		var w2 = b2.m_angularVelocity;
		
		
		
		
		var speed = (dX*(-w1 * axis.y) + dY*(w1 * axis.x)) + (axis.x * ((( v2.x + (-w2 * r2Y)) - v1.x) - (-w1 * r1Y)) + axis.y * ((( v2.y + (w2 * r2X)) - v1.y) - (w1 * r1X)));
		
		return speed;
	}
  IsLimitEnabled() {
		return this.m_enableLimit;
	}
  EnableLimit(flag) {
		this.m_enableLimit = flag;
	}
  GetLowerLimit() {
		return this.m_lowerTranslation;
	}
  GetUpperLimit() {
		return this.m_upperTranslation;
	}
  SetLimits(lower, upper) {
		
		this.m_lowerTranslation = lower;
		this.m_upperTranslation = upper;
	}
  IsMotorEnabled() {
		return this.m_enableMotor;
	}
  EnableMotor(flag) {
		this.m_enableMotor = flag;
	}
  SetMotorSpeed(speed) {
		this.m_motorSpeed = speed;
	}
  GetMotorSpeed() {
		return this.m_motorSpeed;
	}
  SetMaxMotorForce(force) {
		this.m_maxMotorForce = force;
	}
  GetMotorForce() {
		return this.m_motorForce;
	}
  constructor(def) {
		super(def);
		
		var tMat = null;
		var tX = NaN;
		var tY = NaN;
		
		this.m_localAnchor1.SetV(def.localAnchor1);
		this.m_localAnchor2.SetV(def.localAnchor2);
		this.m_localXAxis1.SetV(def.localAxis1);
		
		
		this.m_localYAxis1.x = -this.m_localXAxis1.y;
		this.m_localYAxis1.y = this.m_localXAxis1.x;
		
		this.m_refAngle = def.referenceAngle;
		
		this.m_linearJacobian.SetZero();
		this.m_linearMass = 0.0;
		this.m_force = 0.0;
		
		this.m_angularMass = 0.0;
		this.m_torque = 0.0;
		
		this.m_motorJacobian.SetZero();
		this.m_motorMass = 0.0;
		this.m_motorForce = 0.0;
		this.m_limitForce = 0.0;
		this.m_limitPositionImpulse = 0.0;
		
		this.m_lowerTranslation = def.lowerTranslation;
		this.m_upperTranslation = def.upperTranslation;
		this.m_maxMotorForce = def.maxMotorForce;
		this.m_motorSpeed = def.motorSpeed;
		this.m_enableLimit = def.enableLimit;
		this.m_enableMotor = def.enableMotor;
	}
  InitVelocityConstraints(step) {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		var tX = NaN;
		
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		var invMass1 = b1.m_invMass;
		var invMass2 = b2.m_invMass;
		
		var invI1 = b1.m_invI;
		var invI2 = b2.m_invI;
		
		
		
		
		tMat = b1.m_xf.R;
		var ay1X = tMat.col1.x * this.m_localYAxis1.x + tMat.col2.x * this.m_localYAxis1.y;
		var ay1Y = tMat.col1.y * this.m_localYAxis1.x + tMat.col2.y * this.m_localYAxis1.y;
		
		var eX = b2.m_sweep.c.x + r2X - b1.m_sweep.c.x;
		var eY = b2.m_sweep.c.y + r2Y - b1.m_sweep.c.y;
		
		
		this.m_linearJacobian.linear1.x = -ay1X; 
		this.m_linearJacobian.linear1.y = -ay1Y;
		this.m_linearJacobian.linear2.x = ay1X; 
		this.m_linearJacobian.linear2.y = ay1Y;
		this.m_linearJacobian.angular1 = -(eX * ay1Y - eY * ay1X); 
		this.m_linearJacobian.angular2 = r2X * ay1Y - r2Y * ay1X; 
		
		this.m_linearMass =	invMass1 + invI1 * this.m_linearJacobian.angular1 * this.m_linearJacobian.angular1 +
						invMass2 + invI2 * this.m_linearJacobian.angular2 * this.m_linearJacobian.angular2;
		
		this.m_linearMass = 1.0 / this.m_linearMass;
		
		
		this.m_angularMass = invI1 + invI2;
		if (this.m_angularMass > Number.MIN_VALUE)
		{
			this.m_angularMass = 1.0 / this.m_angularMass;
		}
		
		
		if (this.m_enableLimit || this.m_enableMotor)
		{
			
			
			tMat = b1.m_xf.R;
			var ax1X = tMat.col1.x * this.m_localXAxis1.x + tMat.col2.x * this.m_localXAxis1.y;
			var ax1Y = tMat.col1.y * this.m_localXAxis1.x + tMat.col2.y * this.m_localXAxis1.y;
			
			this.m_motorJacobian.linear1.x = -ax1X; this.m_motorJacobian.linear1.y = -ax1Y;
			this.m_motorJacobian.linear2.x = ax1X; this.m_motorJacobian.linear2.y = ax1Y;
			this.m_motorJacobian.angular1 = -(eX * ax1Y - eY * ax1X); 
			this.m_motorJacobian.angular2 = r2X * ax1Y - r2Y * ax1X; 
			
			this.m_motorMass =	invMass1 + invI1 * this.m_motorJacobian.angular1 * this.m_motorJacobian.angular1 +
							invMass2 + invI2 * this.m_motorJacobian.angular2 * this.m_motorJacobian.angular2;
			
			this.m_motorMass = 1.0 / this.m_motorMass;
			
			if (this.m_enableLimit)
			{
				
				var dX = eX - r1X;
				var dY = eY - r1Y;
				
				var jointTranslation = ax1X * dX + ax1Y * dY;
				if (b2Math.b2Abs(this.m_upperTranslation - this.m_lowerTranslation) < 2.0 * b2Settings.b2_linearSlop)
				{
					this.m_limitState = b2Joint.e_equalLimits;
				}
				else if (jointTranslation <= this.m_lowerTranslation)
				{
					if (this.m_limitState != b2Joint.e_atLowerLimit)
					{
						this.m_limitForce = 0.0;
					}
					this.m_limitState = b2Joint.e_atLowerLimit;
				}
				else if (jointTranslation >= this.m_upperTranslation)
				{
					if (this.m_limitState != b2Joint.e_atUpperLimit)
					{
						this.m_limitForce = 0.0;
					}
					this.m_limitState = b2Joint.e_atUpperLimit;
				}
				else
				{
					this.m_limitState = b2Joint.e_inactiveLimit;
					this.m_limitForce = 0.0;
				}
			}
		}
		
		if (this.m_enableMotor == false)
		{
			this.m_motorForce = 0.0;
		}
		
		if (this.m_enableLimit == false)
		{
			this.m_limitForce = 0.0;
		}
		
		if (step.warmStarting)
		{
			
			var P1X = step.dt * (this.m_force * this.m_linearJacobian.linear1.x + (this.m_motorForce + this.m_limitForce) * this.m_motorJacobian.linear1.x);
			var P1Y = step.dt * (this.m_force * this.m_linearJacobian.linear1.y + (this.m_motorForce + this.m_limitForce) * this.m_motorJacobian.linear1.y);
			
			var P2X = step.dt * (this.m_force * this.m_linearJacobian.linear2.x + (this.m_motorForce + this.m_limitForce) * this.m_motorJacobian.linear2.x);
			var P2Y = step.dt * (this.m_force * this.m_linearJacobian.linear2.y + (this.m_motorForce + this.m_limitForce) * this.m_motorJacobian.linear2.y);
			
			var L1 = step.dt * (this.m_force * this.m_linearJacobian.angular1 - this.m_torque + (this.m_motorForce + this.m_limitForce) * this.m_motorJacobian.angular1);
			
			var L2 = step.dt * (this.m_force * this.m_linearJacobian.angular2 + this.m_torque + (this.m_motorForce + this.m_limitForce) * this.m_motorJacobian.angular2);
			
			
			b1.m_linearVelocity.x += invMass1 * P1X;
			b1.m_linearVelocity.y += invMass1 * P1Y;
			
			b1.m_angularVelocity += invI1 * L1;
			
			
			b2.m_linearVelocity.x += invMass2 * P2X;
			b2.m_linearVelocity.y += invMass2 * P2Y;
			
			b2.m_angularVelocity += invI2 * L2;
		}
		else
		{
			this.m_force = 0.0;
			this.m_torque = 0.0;
			this.m_limitForce = 0.0;
			this.m_motorForce = 0.0;
		}
		
		this.m_limitPositionImpulse = 0.0;
		
	}
  SolveVelocityConstraints(step) {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var invMass1 = b1.m_invMass;
		var invMass2 = b2.m_invMass;
		var invI1 = b1.m_invI;
		var invI2 = b2.m_invI;
		
		var oldLimitForce = NaN;
		
		
		var linearCdot = this.m_linearJacobian.Compute(b1.m_linearVelocity, b1.m_angularVelocity, b2.m_linearVelocity, b2.m_angularVelocity);
		var force = -step.inv_dt * this.m_linearMass * linearCdot;
		this.m_force += force;
		
		var P = step.dt * force;
		
		b1.m_linearVelocity.x += (invMass1 * P) * this.m_linearJacobian.linear1.x;
		b1.m_linearVelocity.y += (invMass1 * P) * this.m_linearJacobian.linear1.y;
		
		b1.m_angularVelocity += invI1 * P * this.m_linearJacobian.angular1;
		
		
		b2.m_linearVelocity.x += (invMass2 * P) * this.m_linearJacobian.linear2.x;
		b2.m_linearVelocity.y += (invMass2 * P) * this.m_linearJacobian.linear2.y;
		
		b2.m_angularVelocity += invI2 * P * this.m_linearJacobian.angular2;
		
		
		var angularCdot = b2.m_angularVelocity - b1.m_angularVelocity;
		var torque = -step.inv_dt * this.m_angularMass * angularCdot;
		this.m_torque += torque;
		
		var L = step.dt * torque;
		b1.m_angularVelocity -= invI1 * L;
		b2.m_angularVelocity += invI2 * L;
		
		
		if (this.m_enableMotor && this.m_limitState != b2Joint.e_equalLimits)
		{
			var motorCdot = this.m_motorJacobian.Compute(b1.m_linearVelocity, b1.m_angularVelocity, b2.m_linearVelocity, b2.m_angularVelocity) - this.m_motorSpeed;
			var motorForce = -step.inv_dt * this.m_motorMass * motorCdot;
			var oldMotorForce = this.m_motorForce;
			this.m_motorForce = b2Math.b2Clamp(this.m_motorForce + motorForce, -this.m_maxMotorForce, this.m_maxMotorForce);
			motorForce = this.m_motorForce - oldMotorForce;
			
			P = step.dt * motorForce;
			
			b1.m_linearVelocity.x += (invMass1 * P) * this.m_motorJacobian.linear1.x;
			b1.m_linearVelocity.y += (invMass1 * P) * this.m_motorJacobian.linear1.y;
			
			b1.m_angularVelocity += invI1 * P * this.m_motorJacobian.angular1;
			
			
			b2.m_linearVelocity.x += (invMass2 * P) * this.m_motorJacobian.linear2.x;
			b2.m_linearVelocity.y += (invMass2 * P) * this.m_motorJacobian.linear2.y;
			
			b2.m_angularVelocity += invI2 * P * this.m_motorJacobian.angular2;
		}
		
		
		if (this.m_enableLimit && this.m_limitState != b2Joint.e_inactiveLimit)
		{
			var limitCdot = this.m_motorJacobian.Compute(b1.m_linearVelocity, b1.m_angularVelocity, b2.m_linearVelocity, b2.m_angularVelocity);
			var limitForce = -step.inv_dt * this.m_motorMass * limitCdot;
			
			if (this.m_limitState == b2Joint.e_equalLimits)
			{
				this.m_limitForce += limitForce;
			}
			else if (this.m_limitState == b2Joint.e_atLowerLimit)
			{
				oldLimitForce = this.m_limitForce;
				this.m_limitForce = b2Math.b2Max(this.m_limitForce + limitForce, 0.0);
				limitForce = this.m_limitForce - oldLimitForce;
			}
			else if (this.m_limitState == b2Joint.e_atUpperLimit)
			{
				oldLimitForce = this.m_limitForce;
				this.m_limitForce = b2Math.b2Min(this.m_limitForce + limitForce, 0.0);
				limitForce = this.m_limitForce - oldLimitForce;
			}
			
			P = step.dt * limitForce;
			
			b1.m_linearVelocity.x += (invMass1 * P) * this.m_motorJacobian.linear1.x;
			b1.m_linearVelocity.y += (invMass1 * P) * this.m_motorJacobian.linear1.y;
			
			b1.m_angularVelocity += invI1 * P * this.m_motorJacobian.angular1;
			
			
			b2.m_linearVelocity.x += (invMass2 * P) * this.m_motorJacobian.linear2.x;
			b2.m_linearVelocity.y += (invMass2 * P) * this.m_motorJacobian.linear2.y;
			
			b2.m_angularVelocity += invI2 * P * this.m_motorJacobian.angular2;
		}
	}
  SolvePositionConstraints() {
		
		var limitC = NaN;
		var oldLimitImpulse = NaN;
		
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var invMass1 = b1.m_invMass;
		var invMass2 = b2.m_invMass;
		var invI1 = b1.m_invI;
		var invI2 = b2.m_invI;
		
		var tMat = null;
		var tX = NaN;
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		var p1X = b1.m_sweep.c.x + r1X;
		var p1Y = b1.m_sweep.c.y + r1Y;
		
		var p2X = b2.m_sweep.c.x + r2X;
		var p2Y = b2.m_sweep.c.y + r2Y;
		
		var dX = p2X - p1X;
		var dY = p2Y - p1Y;
		
		tMat = b1.m_xf.R;
		var ay1X = tMat.col1.x * this.m_localYAxis1.x + tMat.col2.x * this.m_localYAxis1.y;
		var ay1Y = tMat.col1.y * this.m_localYAxis1.x + tMat.col2.y * this.m_localYAxis1.y;
		
		
		
		var linearC = ay1X*dX + ay1Y*dY;
		
		linearC = b2Math.b2Clamp(linearC, -b2Settings.b2_maxLinearCorrection, b2Settings.b2_maxLinearCorrection);
		var linearImpulse = -this.m_linearMass * linearC;
		
		
		b1.m_sweep.c.x += (invMass1 * linearImpulse) * this.m_linearJacobian.linear1.x;
		b1.m_sweep.c.y += (invMass1 * linearImpulse) * this.m_linearJacobian.linear1.y;
		
		b1.m_sweep.a += invI1 * linearImpulse * this.m_linearJacobian.angular1;
		
		
		
		b2.m_sweep.c.x += (invMass2 * linearImpulse) * this.m_linearJacobian.linear2.x;
		b2.m_sweep.c.y += (invMass2 * linearImpulse) * this.m_linearJacobian.linear2.y;
		
		b2.m_sweep.a += invI2 * linearImpulse * this.m_linearJacobian.angular2;
		
		
		var positionError = b2Math.b2Abs(linearC);
		
		
		var angularC = b2.m_sweep.a - b1.m_sweep.a - this.m_refAngle;
		
		angularC = b2Math.b2Clamp(angularC, -b2Settings.b2_maxAngularCorrection, b2Settings.b2_maxAngularCorrection);
		var angularImpulse = -this.m_angularMass * angularC;
		
		b1.m_sweep.a -= b1.m_invI * angularImpulse;
		b2.m_sweep.a += b2.m_invI * angularImpulse;
		b1.SynchronizeTransform();
		b2.SynchronizeTransform();
		
		var angularError = b2Math.b2Abs(angularC);
		
		
		if (this.m_enableLimit && this.m_limitState != b2Joint.e_inactiveLimit)
		{
			
			
			tMat = b1.m_xf.R;
			r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
			r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
			tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
			r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
			r1X = tX;
			
			tMat = b2.m_xf.R;
			r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
			r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
			tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
			r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
			r2X = tX;
			
			
			p1X = b1.m_sweep.c.x + r1X;
			p1Y = b1.m_sweep.c.y + r1Y;
			
			p2X = b2.m_sweep.c.x + r2X;
			p2Y = b2.m_sweep.c.y + r2Y;
			
			dX = p2X - p1X;
			dY = p2Y - p1Y;
			
			tMat = b1.m_xf.R;
			var ax1X = tMat.col1.x * this.m_localXAxis1.x + tMat.col2.x * this.m_localXAxis1.y;
			var ax1Y = tMat.col1.y * this.m_localXAxis1.x + tMat.col2.y * this.m_localXAxis1.y;
			
			
			var translation = (ax1X*dX + ax1Y*dY);
			var limitImpulse = 0.0;
			
			if (this.m_limitState == b2Joint.e_equalLimits)
			{
				
				limitC = b2Math.b2Clamp(translation, -b2Settings.b2_maxLinearCorrection, b2Settings.b2_maxLinearCorrection);
				limitImpulse = -this.m_motorMass * limitC;
				positionError = b2Math.b2Max(positionError, b2Math.b2Abs(angularC));
			}
			else if (this.m_limitState == b2Joint.e_atLowerLimit)
			{
				limitC = translation - this.m_lowerTranslation;
				positionError = b2Math.b2Max(positionError, -limitC);
				
				
				limitC = b2Math.b2Clamp(limitC + b2Settings.b2_linearSlop, -b2Settings.b2_maxLinearCorrection, 0.0);
				limitImpulse = -this.m_motorMass * limitC;
				oldLimitImpulse = this.m_limitPositionImpulse;
				this.m_limitPositionImpulse = b2Math.b2Max(this.m_limitPositionImpulse + limitImpulse, 0.0);
				limitImpulse = this.m_limitPositionImpulse - oldLimitImpulse;
			}
			else if (this.m_limitState == b2Joint.e_atUpperLimit)
			{
				limitC = translation - this.m_upperTranslation;
				positionError = b2Math.b2Max(positionError, limitC);
				
				
				limitC = b2Math.b2Clamp(limitC - b2Settings.b2_linearSlop, 0.0, b2Settings.b2_maxLinearCorrection);
				limitImpulse = -this.m_motorMass * limitC;
				oldLimitImpulse = this.m_limitPositionImpulse;
				this.m_limitPositionImpulse = b2Math.b2Min(this.m_limitPositionImpulse + limitImpulse, 0.0);
				limitImpulse = this.m_limitPositionImpulse - oldLimitImpulse;
			}
			
			
			b1.m_sweep.c.x += (invMass1 * limitImpulse) * this.m_motorJacobian.linear1.x;
			b1.m_sweep.c.y += (invMass1 * limitImpulse) * this.m_motorJacobian.linear1.y;
			
			b1.m_sweep.a += invI1 * limitImpulse * this.m_motorJacobian.angular1;
			
			
			b2.m_sweep.c.x += (invMass2 * limitImpulse) * this.m_motorJacobian.linear2.x;
			b2.m_sweep.c.y += (invMass2 * limitImpulse) * this.m_motorJacobian.linear2.y;
			
			b2.m_sweep.a += invI2 * limitImpulse * this.m_motorJacobian.angular2;
			
			b1.SynchronizeTransform();
			b2.SynchronizeTransform();
			
		}
		
		return positionError <= b2Settings.b2_linearSlop && angularError <= b2Settings.b2_angularSlop;
		
	}
}
class b2PrismaticJointDef extends b2JointDef {
  localAnchor1 = new b2Vec2();
  localAnchor2 = new b2Vec2();
  localAxis1 = new b2Vec2();
  referenceAngle = NaN;
  enableLimit = false;
  lowerTranslation = NaN;
  upperTranslation = NaN;
  enableMotor = false;
  maxMotorForce = NaN;
  motorSpeed = NaN;
  constructor() {super();

		this.type = b2Joint.e_prismaticJoint;
		
		
		this.localAxis1.Set(1.0, 0.0);
		this.referenceAngle = 0.0;
		this.enableLimit = false;
		this.lowerTranslation = 0.0;
		this.upperTranslation = 0.0;
		this.enableMotor = false;
		this.maxMotorForce = 0.0;
		this.motorSpeed = 0.0;
	}
  Initialize(b1, b2, anchor, axis) {
		this.body1 = b1;
		this.body2 = b2;
		this.localAnchor1 = this.body1.GetLocalPoint(anchor);
		this.localAnchor2 = this.body2.GetLocalPoint(anchor);
		this.localAxis1 = this.body1.GetLocalVector(axis);
		this.referenceAngle = this.body2.GetAngle() - this.body1.GetAngle();
	}
}
class b2Proxy {
  lowerBounds = [uint(0), uint(0)];
  upperBounds = [uint(0), uint(0)];
  overlapCount = 0;
  timeStamp = 0;
  userData = null;
  GetNext() { return this.lowerBounds[0]; }
  SetNext(next) {next = uint(next); this.lowerBounds[0] = next & 0x0000ffff; }
  IsValid() { return this.overlapCount != b2BroadPhase.b2_invalid; }
}
class b2PulleyJoint extends b2Joint {
  m_ground = null;
  m_groundAnchor1 = new b2Vec2();
  m_groundAnchor2 = new b2Vec2();
  m_localAnchor1 = new b2Vec2();
  m_localAnchor2 = new b2Vec2();
  m_u1 = new b2Vec2();
  m_u2 = new b2Vec2();
  m_constant = NaN;
  m_ratio = NaN;
  m_maxLength1 = NaN;
  m_maxLength2 = NaN;
  m_pulleyMass = NaN;
  m_limitMass1 = NaN;
  m_limitMass2 = NaN;
  m_force = NaN;
  m_limitForce1 = NaN;
  m_limitForce2 = NaN;
  m_positionImpulse = NaN;
  m_limitPositionImpulse1 = NaN;
  m_limitPositionImpulse2 = NaN;
  m_state = 0;
  m_limitState1 = 0;
  m_limitState2 = 0;
  GetAnchor1() {
		return this.m_body1.GetWorldPoint(this.m_localAnchor1);
	}
  GetAnchor2() {
		return this.m_body2.GetWorldPoint(this.m_localAnchor2);
	}
  GetReactionForce() {
		
		var F = this.m_u2.Copy();
		F.Multiply(this.m_force);
		return F;
	}
  GetReactionTorque() {
		return 0.0;
	}
  GetGroundAnchor1() {
		
		var a = this.m_ground.m_xf.position.Copy();
		a.Add(this.m_groundAnchor1);
		return a;
	}
  GetGroundAnchor2() {
		
		var a = this.m_ground.m_xf.position.Copy();
		a.Add(this.m_groundAnchor2);
		return a;
	}
  GetLength1() {
		var p = this.m_body1.GetWorldPoint(this.m_localAnchor1);
		
		var sX = this.m_ground.m_xf.position.x + this.m_groundAnchor1.x;
		var sY = this.m_ground.m_xf.position.y + this.m_groundAnchor1.y;
		
		var dX = p.x - sX;
		var dY = p.y - sY;
		
		return Math.sqrt(dX*dX + dY*dY);
	}
  GetLength2() {
		var p = this.m_body2.GetWorldPoint(this.m_localAnchor2);
		
		var sX = this.m_ground.m_xf.position.x + this.m_groundAnchor2.x;
		var sY = this.m_ground.m_xf.position.y + this.m_groundAnchor2.y;
		
		var dX = p.x - sX;
		var dY = p.y - sY;
		
		return Math.sqrt(dX*dX + dY*dY);
	}
  GetRatio() {
		return this.m_ratio;
	}
  constructor(def) {
		
		
		super(def);
		
		var tMat = null;
		var tX = NaN;
		var tY = NaN;
		
		this.m_ground = this.m_body1.m_world.m_groundBody;
		
		this.m_groundAnchor1.x = def.groundAnchor1.x - this.m_ground.m_xf.position.x;
		this.m_groundAnchor1.y = def.groundAnchor1.y - this.m_ground.m_xf.position.y;
		
		this.m_groundAnchor2.x = def.groundAnchor2.x - this.m_ground.m_xf.position.x;
		this.m_groundAnchor2.y = def.groundAnchor2.y - this.m_ground.m_xf.position.y;
		
		this.m_localAnchor1.SetV(def.localAnchor1);
		
		this.m_localAnchor2.SetV(def.localAnchor2);
		
		
		this.m_ratio = def.ratio;
		
		this.m_constant = def.length1 + this.m_ratio * def.length2;
		
		this.m_maxLength1 = b2Math.b2Min(def.maxLength1, this.m_constant - this.m_ratio * b2PulleyJoint.b2_minPulleyLength);
		this.m_maxLength2 = b2Math.b2Min(def.maxLength2, (this.m_constant - b2PulleyJoint.b2_minPulleyLength) / this.m_ratio);
		
		this.m_force = 0.0;
		this.m_limitForce1 = 0.0;
		this.m_limitForce2 = 0.0;
		
	}
  InitVelocityConstraints(step) {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		var tX = (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		var p1X = b1.m_sweep.c.x + r1X;
		var p1Y = b1.m_sweep.c.y + r1Y;
		
		var p2X = b2.m_sweep.c.x + r2X;
		var p2Y = b2.m_sweep.c.y + r2Y;
		
		
		var s1X = this.m_ground.m_xf.position.x + this.m_groundAnchor1.x;
		var s1Y = this.m_ground.m_xf.position.y + this.m_groundAnchor1.y;
		
		var s2X = this.m_ground.m_xf.position.x + this.m_groundAnchor2.x;
		var s2Y = this.m_ground.m_xf.position.y + this.m_groundAnchor2.y;
		
		
		
		this.m_u1.Set(p1X - s1X, p1Y - s1Y);
		
		this.m_u2.Set(p2X - s2X, p2Y - s2Y);
		
		var length1 = this.m_u1.Length();
		var length2 = this.m_u2.Length();
		
		if (length1 > b2Settings.b2_linearSlop)
		{
			
			this.m_u1.Multiply(1.0 / length1);
		}
		else
		{
			this.m_u1.SetZero();
		}
		
		if (length2 > b2Settings.b2_linearSlop)
		{
			
			this.m_u2.Multiply(1.0 / length2);
		}
		else
		{
			this.m_u2.SetZero();
		}
		
		var C = this.m_constant - length1 - this.m_ratio * length2;
		if (C > 0.0)
		{
			this.m_state = b2Joint.e_inactiveLimit;
			this.m_force = 0.0;
		}
		else
		{
			this.m_state = b2Joint.e_atUpperLimit;
			this.m_positionImpulse = 0.0;
		}
		
		if (length1 < this.m_maxLength1)
		{
			this.m_limitState1 = b2Joint.e_inactiveLimit;
			this.m_limitForce1 = 0.0;
		}
		else
		{
			this.m_limitState1 = b2Joint.e_atUpperLimit;
			this.m_limitPositionImpulse1 = 0.0;
		}
		
		if (length2 < this.m_maxLength2)
		{
			this.m_limitState2 = b2Joint.e_inactiveLimit;
			this.m_limitForce2 = 0.0;
		}
		else
		{
			this.m_limitState2 = b2Joint.e_atUpperLimit;
			this.m_limitPositionImpulse2 = 0.0;
		}
		
		
		
		var cr1u1 = r1X * this.m_u1.y - r1Y * this.m_u1.x;
		
		var cr2u2 = r2X * this.m_u2.y - r2Y * this.m_u2.x;
		
		this.m_limitMass1 = b1.m_invMass + b1.m_invI * cr1u1 * cr1u1;
		this.m_limitMass2 = b2.m_invMass + b2.m_invI * cr2u2 * cr2u2;
		this.m_pulleyMass = this.m_limitMass1 + this.m_ratio * this.m_ratio * this.m_limitMass2;
		
		
		
		this.m_limitMass1 = 1.0 / this.m_limitMass1;
		this.m_limitMass2 = 1.0 / this.m_limitMass2;
		this.m_pulleyMass = 1.0 / this.m_pulleyMass;
		
		if (step.warmStarting)
		{
			
			
			
			var P1X = step.dt * (-this.m_force - this.m_limitForce1) * this.m_u1.x;
			var P1Y = step.dt * (-this.m_force - this.m_limitForce1) * this.m_u1.y;
			
			
			var P2X = step.dt * (-this.m_ratio * this.m_force - this.m_limitForce2) * this.m_u2.x;
			var P2Y = step.dt * (-this.m_ratio * this.m_force - this.m_limitForce2) * this.m_u2.y;
			
			b1.m_linearVelocity.x += b1.m_invMass * P1X;
			b1.m_linearVelocity.y += b1.m_invMass * P1Y;
			
			b1.m_angularVelocity += b1.m_invI * (r1X * P1Y - r1Y * P1X);
			
			b2.m_linearVelocity.x += b2.m_invMass * P2X;
			b2.m_linearVelocity.y += b2.m_invMass * P2Y;
			
			b2.m_angularVelocity += b2.m_invI * (r2X * P2Y - r2Y * P2X);
		}
		else
		{
			this.m_force = 0.0;
			this.m_limitForce1 = 0.0;
			this.m_limitForce2 = 0.0;
		}
	}
  SolveVelocityConstraints(step) {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		var tX = (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		var v1X = NaN;
		var v1Y = NaN;
		var v2X = NaN;
		var v2Y = NaN;
		var P1X = NaN;
		var P1Y = NaN;
		var P2X = NaN;
		var P2Y = NaN;
		var Cdot = NaN;
		var force = NaN;
		var oldForce = NaN;
		
		if (this.m_state == b2Joint.e_atUpperLimit)
		{
			
			v1X = b1.m_linearVelocity.x + (-b1.m_angularVelocity * r1Y);
			v1Y = b1.m_linearVelocity.y + (b1.m_angularVelocity * r1X);
			
			v2X = b2.m_linearVelocity.x + (-b2.m_angularVelocity * r2Y);
			v2Y = b2.m_linearVelocity.y + (b2.m_angularVelocity * r2X);
			
			
			Cdot = -(this.m_u1.x * v1X + this.m_u1.y * v1Y) - this.m_ratio * (this.m_u2.x * v2X + this.m_u2.y * v2Y);
			force = -step.inv_dt * this.m_pulleyMass * Cdot;
			oldForce = this.m_force;
			this.m_force = b2Math.b2Max(0.0, this.m_force + force);
			force = this.m_force - oldForce;
			
			
			P1X = -step.dt * force * this.m_u1.x;
			P1Y = -step.dt * force * this.m_u1.y;
			
			P2X = -step.dt * this.m_ratio * force * this.m_u2.x;
			P2Y = -step.dt * this.m_ratio * force * this.m_u2.y;
			
			b1.m_linearVelocity.x += b1.m_invMass * P1X;
			b1.m_linearVelocity.y += b1.m_invMass * P1Y;
			
			b1.m_angularVelocity += b1.m_invI * (r1X * P1Y - r1Y * P1X);
			
			b2.m_linearVelocity.x += b2.m_invMass * P2X;
			b2.m_linearVelocity.y += b2.m_invMass * P2Y;
			
			b2.m_angularVelocity += b2.m_invI * (r2X * P2Y - r2Y * P2X);
		}
		
		if (this.m_limitState1 == b2Joint.e_atUpperLimit)
		{
			
			v1X = b1.m_linearVelocity.x + (-b1.m_angularVelocity * r1Y);
			v1Y = b1.m_linearVelocity.y + (b1.m_angularVelocity * r1X);
			
			
			Cdot = -(this.m_u1.x * v1X + this.m_u1.y * v1Y);
			force = -step.inv_dt * this.m_limitMass1 * Cdot;
			oldForce = this.m_limitForce1;
			this.m_limitForce1 = b2Math.b2Max(0.0, this.m_limitForce1 + force);
			force = this.m_limitForce1 - oldForce;
			
			
			P1X = -step.dt * force * this.m_u1.x;
			P1Y = -step.dt * force * this.m_u1.y;
			
			b1.m_linearVelocity.x += b1.m_invMass * P1X;
			b1.m_linearVelocity.y += b1.m_invMass * P1Y;
			
			b1.m_angularVelocity += b1.m_invI * (r1X * P1Y - r1Y * P1X);
		}
		
		if (this.m_limitState2 == b2Joint.e_atUpperLimit)
		{
			
			v2X = b2.m_linearVelocity.x + (-b2.m_angularVelocity * r2Y);
			v2Y = b2.m_linearVelocity.y + (b2.m_angularVelocity * r2X);
			
			
			Cdot = -(this.m_u2.x * v2X + this.m_u2.y * v2Y);
			force = -step.inv_dt * this.m_limitMass2 * Cdot;
			oldForce = this.m_limitForce2;
			this.m_limitForce2 = b2Math.b2Max(0.0, this.m_limitForce2 + force);
			force = this.m_limitForce2 - oldForce;
			
			
			P2X = -step.dt * force * this.m_u2.x;
			P2Y = -step.dt * force * this.m_u2.y;
			
			b2.m_linearVelocity.x += b2.m_invMass * P2X;
			b2.m_linearVelocity.y += b2.m_invMass * P2Y;
			
			b2.m_angularVelocity += b2.m_invI * (r2X * P2Y - r2Y * P2X);
		}
	}
  SolvePositionConstraints() {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		
		
		var s1X = this.m_ground.m_xf.position.x + this.m_groundAnchor1.x;
		var s1Y = this.m_ground.m_xf.position.y + this.m_groundAnchor1.y;
		
		var s2X = this.m_ground.m_xf.position.x + this.m_groundAnchor2.x;
		var s2Y = this.m_ground.m_xf.position.y + this.m_groundAnchor2.y;
		
		
		var r1X = NaN;
		var r1Y = NaN;
		var r2X = NaN;
		var r2Y = NaN;
		var p1X = NaN;
		var p1Y = NaN;
		var p2X = NaN;
		var p2Y = NaN;
		var length1 = NaN;
		var length2 = NaN;
		var C = NaN;
		var impulse = NaN;
		var oldImpulse = NaN;
		var oldLimitPositionImpulse = NaN;
		
		var tX = NaN;
		
		var linearError = 0.0;
		
		if (this.m_state == b2Joint.e_atUpperLimit)
		{
			
			tMat = b1.m_xf.R;
			r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
			r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
			tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
			r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
			r1X = tX;
			
			tMat = b2.m_xf.R;
			r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
			r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
			tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
			r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
			r2X = tX;
			
			
			p1X = b1.m_sweep.c.x + r1X;
			p1Y = b1.m_sweep.c.y + r1Y;
			
			p2X = b2.m_sweep.c.x + r2X;
			p2Y = b2.m_sweep.c.y + r2Y;
			
			
			
			this.m_u1.Set(p1X - s1X, p1Y - s1Y);
			
			this.m_u2.Set(p2X - s2X, p2Y - s2Y);
			
			length1 = this.m_u1.Length();
			length2 = this.m_u2.Length();
			
			if (length1 > b2Settings.b2_linearSlop)
			{
				
				this.m_u1.Multiply( 1.0 / length1 );
			}
			else
			{
				this.m_u1.SetZero();
			}
			
			if (length2 > b2Settings.b2_linearSlop)
			{
				
				this.m_u2.Multiply( 1.0 / length2 );
			}
			else
			{
				this.m_u2.SetZero();
			}
			
			C = this.m_constant - length1 - this.m_ratio * length2;
			linearError = b2Math.b2Max(linearError, -C);
			C = b2Math.b2Clamp(C + b2Settings.b2_linearSlop, -b2Settings.b2_maxLinearCorrection, 0.0);
			impulse = -this.m_pulleyMass * C;
			
			oldImpulse = this.m_positionImpulse;
			this.m_positionImpulse = b2Math.b2Max(0.0, this.m_positionImpulse + impulse);
			impulse = this.m_positionImpulse - oldImpulse;
			
			p1X = -impulse * this.m_u1.x;
			p1Y = -impulse * this.m_u1.y;
			p2X = -this.m_ratio * impulse * this.m_u2.x;
			p2Y = -this.m_ratio * impulse * this.m_u2.y;
			
			b1.m_sweep.c.x += b1.m_invMass * p1X;
			b1.m_sweep.c.y += b1.m_invMass * p1Y;
			b1.m_sweep.a += b1.m_invI * (r1X * p1Y - r1Y * p1X);
			b2.m_sweep.c.x += b2.m_invMass * p2X;
			b2.m_sweep.c.y += b2.m_invMass * p2Y;
			b2.m_sweep.a += b2.m_invI * (r2X * p2Y - r2Y * p2X);
			
			b1.SynchronizeTransform();
			b2.SynchronizeTransform();
		}
		
		if (this.m_limitState1 == b2Joint.e_atUpperLimit)
		{
			
			tMat = b1.m_xf.R;
			r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
			r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
			tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
			r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
			r1X = tX;
			
			p1X = b1.m_sweep.c.x + r1X;
			p1Y = b1.m_sweep.c.y + r1Y;
			
			
			this.m_u1.Set(p1X - s1X, p1Y - s1Y);
			
			length1 = this.m_u1.Length();
			
			if (length1 > b2Settings.b2_linearSlop)
			{
				
				this.m_u1.x *= 1.0 / length1;
				this.m_u1.y *= 1.0 / length1;
			}
			else
			{
				this.m_u1.SetZero();
			}
			
			C = this.m_maxLength1 - length1;
			linearError = b2Math.b2Max(linearError, -C);
			C = b2Math.b2Clamp(C + b2Settings.b2_linearSlop, -b2Settings.b2_maxLinearCorrection, 0.0);
			impulse = -this.m_limitMass1 * C;
			oldLimitPositionImpulse = this.m_limitPositionImpulse1;
			this.m_limitPositionImpulse1 = b2Math.b2Max(0.0, this.m_limitPositionImpulse1 + impulse);
			impulse = this.m_limitPositionImpulse1 - oldLimitPositionImpulse;
			
			
			p1X = -impulse * this.m_u1.x;
			p1Y = -impulse * this.m_u1.y;
			
			b1.m_sweep.c.x += b1.m_invMass * p1X;
			b1.m_sweep.c.y += b1.m_invMass * p1Y;
			
			b1.m_sweep.a += b1.m_invI * (r1X * p1Y - r1Y * p1X);
			
			b1.SynchronizeTransform();
		}
		
		if (this.m_limitState2 == b2Joint.e_atUpperLimit)
		{
			
			tMat = b2.m_xf.R;
			r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
			r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
			tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
			r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
			r2X = tX;
			
			p2X = b2.m_sweep.c.x + r2X;
			p2Y = b2.m_sweep.c.y + r2Y;
			
			
			this.m_u2.Set(p2X - s2X, p2Y - s2Y);
			
			length2 = this.m_u2.Length();
			
			if (length2 > b2Settings.b2_linearSlop)
			{
				
				this.m_u2.x *= 1.0 / length2;
				this.m_u2.y *= 1.0 / length2;
			}
			else
			{
				this.m_u2.SetZero();
			}
			
			C = this.m_maxLength2 - length2;
			linearError = b2Math.b2Max(linearError, -C);
			C = b2Math.b2Clamp(C + b2Settings.b2_linearSlop, -b2Settings.b2_maxLinearCorrection, 0.0);
			impulse = -this.m_limitMass2 * C;
			oldLimitPositionImpulse = this.m_limitPositionImpulse2;
			this.m_limitPositionImpulse2 = b2Math.b2Max(0.0, this.m_limitPositionImpulse2 + impulse);
			impulse = this.m_limitPositionImpulse2 - oldLimitPositionImpulse;
			
			
			p2X = -impulse * this.m_u2.x;
			p2Y = -impulse * this.m_u2.y;
			
			
			b2.m_sweep.c.x += b2.m_invMass * p2X;
			b2.m_sweep.c.y += b2.m_invMass * p2Y;
			
			b2.m_sweep.a += b2.m_invI * (r2X * p2Y - r2Y * p2X);
			
			b2.SynchronizeTransform();
		}
		
		return linearError < b2Settings.b2_linearSlop;
	}
}
class b2PulleyJointDef extends b2JointDef {
  groundAnchor1 = new b2Vec2();
  groundAnchor2 = new b2Vec2();
  localAnchor1 = new b2Vec2();
  localAnchor2 = new b2Vec2();
  length1 = NaN;
  maxLength1 = NaN;
  length2 = NaN;
  maxLength2 = NaN;
  ratio = NaN;
  constructor() {super();

		this.type = b2Joint.e_pulleyJoint;
		this.groundAnchor1.Set(-1.0, 1.0);
		this.groundAnchor2.Set(1.0, 1.0);
		this.localAnchor1.Set(-1.0, 0.0);
		this.localAnchor2.Set(1.0, 0.0);
		this.length1 = 0.0;
		this.maxLength1 = 0.0;
		this.length2 = 0.0;
		this.maxLength2 = 0.0;
		this.ratio = 1.0;
		this.collideConnected = true;
	}
  Initialize(b1, b2, ga1, ga2, anchor1, anchor2, r) {
		this.body1 = b1;
		this.body2 = b2;
		this.groundAnchor1.SetV( ga1 );
		this.groundAnchor2.SetV( ga2 );
		this.localAnchor1 = this.body1.GetLocalPoint(anchor1);
		this.localAnchor2 = this.body2.GetLocalPoint(anchor2);
		
		var d1X = anchor1.x - ga1.x;
		var d1Y = anchor1.y - ga1.y;
		
		this.length1 = Math.sqrt(d1X*d1X + d1Y*d1Y);
		
		
		var d2X = anchor2.x - ga2.x;
		var d2Y = anchor2.y - ga2.y;
		
		this.length2 = Math.sqrt(d2X*d2X + d2Y*d2Y);
		
		this.ratio = r;
		
		var C = this.length1 + this.ratio * this.length2;
		this.maxLength1 = C - this.ratio * b2PulleyJoint.b2_minPulleyLength;
		this.maxLength2 = (C - b2PulleyJoint.b2_minPulleyLength) / this.ratio;
	}
}
class b2RevoluteJoint extends b2Joint {
  K = new b2Mat22();
  K1 = new b2Mat22();
  K2 = new b2Mat22();
  K3 = new b2Mat22();
  m_localAnchor1 = new b2Vec2();
  m_localAnchor2 = new b2Vec2();
  m_pivotForce = new b2Vec2();
  m_motorForce = NaN;
  m_limitForce = NaN;
  m_limitPositionImpulse = NaN;
  m_pivotMass = new b2Mat22();
  m_motorMass = NaN;
  m_enableMotor = false;
  m_maxMotorTorque = NaN;
  m_motorSpeed = NaN;
  m_enableLimit = false;
  m_referenceAngle = NaN;
  m_lowerAngle = NaN;
  m_upperAngle = NaN;
  m_limitState = 0;
  GetAnchor1() {
		return this.m_body1.GetWorldPoint(this.m_localAnchor1);
	}
  GetAnchor2() {
		return this.m_body2.GetWorldPoint(this.m_localAnchor2);
	}
  GetReactionForce() {
		return this.m_pivotForce;
	}
  GetReactionTorque() {
		return this.m_limitForce;
	}
  GetJointAngle() {
		
		
		return this.m_body2.m_sweep.a - this.m_body1.m_sweep.a - this.m_referenceAngle;
	}
  GetJointSpeed() {
		
		
		return this.m_body2.m_angularVelocity - this.m_body1.m_angularVelocity;
	}
  IsLimitEnabled() {
		return this.m_enableLimit;
	}
  EnableLimit(flag) {
		this.m_enableLimit = flag;
	}
  GetLowerLimit() {
		return this.m_lowerAngle;
	}
  GetUpperLimit() {
		return this.m_upperAngle;
	}
  SetLimits(lower, upper) {
		
		this.m_lowerAngle = lower;
		this.m_upperAngle = upper;
	}
  IsMotorEnabled() {
		return this.m_enableMotor;
	}
  EnableMotor(flag) {
		this.m_enableMotor = flag;
	}
  SetMotorSpeed(speed) {
		this.m_motorSpeed = speed;
	}
  GetMotorSpeed() {
		return this.m_motorSpeed;
	}
  SetMaxMotorTorque(torque) {
		this.m_maxMotorTorque = torque;
	}
  GetMotorTorque() {
		return this.m_motorForce;
	}
  constructor(def) {
		super(def);
		
		
		this.m_localAnchor1.SetV(def.localAnchor1);
		
		this.m_localAnchor2.SetV(def.localAnchor2);
		
		this.m_referenceAngle = def.referenceAngle;
		
		this.m_pivotForce.Set(0.0, 0.0);
		this.m_motorForce = 0.0;
		this.m_limitForce = 0.0;
		this.m_limitPositionImpulse = 0.0;
		
		this.m_lowerAngle = def.lowerAngle;
		this.m_upperAngle = def.upperAngle;
		this.m_maxMotorTorque = def.maxMotorTorque;
		this.m_motorSpeed = def.motorSpeed;
		this.m_enableLimit = def.enableLimit;
		this.m_enableMotor = def.enableMotor;
	}
  InitVelocityConstraints(step) {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		var tX = NaN;
		
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		
		
		var invMass1 = b1.m_invMass;
		var invMass2 = b2.m_invMass;
		var invI1 = b1.m_invI;
		var invI2 = b2.m_invI;
		
		
		this.K1.col1.x = invMass1 + invMass2;	this.K1.col2.x = 0.0;
		this.K1.col1.y = 0.0;					this.K1.col2.y = invMass1 + invMass2;
		
		
		this.K2.col1.x =  invI1 * r1Y * r1Y;	this.K2.col2.x = -invI1 * r1X * r1Y;
		this.K2.col1.y = -invI1 * r1X * r1Y;	this.K2.col2.y =  invI1 * r1X * r1X;
		
		
		this.K3.col1.x =  invI2 * r2Y * r2Y;	this.K3.col2.x = -invI2 * r2X * r2Y;
		this.K3.col1.y = -invI2 * r2X * r2Y;	this.K3.col2.y =  invI2 * r2X * r2X;
		
		
		this.K.SetM(this.K1);
		this.K.AddM(this.K2);
		this.K.AddM(this.K3);
		
		
		this.K.Invert(this.m_pivotMass);
		
		this.m_motorMass = 1.0 / (invI1 + invI2);
		
		if (this.m_enableMotor == false)
		{
			this.m_motorForce = 0.0;
		}
		
		if (this.m_enableLimit)
		{
			
			var jointAngle = b2.m_sweep.a - b1.m_sweep.a - this.m_referenceAngle;
			if (b2Math.b2Abs(this.m_upperAngle - this.m_lowerAngle) < 2.0 * b2Settings.b2_angularSlop)
			{
				this.m_limitState = b2Joint.e_equalLimits;
			}
			else if (jointAngle <= this.m_lowerAngle)
			{
				if (this.m_limitState != b2Joint.e_atLowerLimit)
				{
					this.m_limitForce = 0.0;
				}
				this.m_limitState = b2Joint.e_atLowerLimit;
			}
			else if (jointAngle >= this.m_upperAngle)
			{
				if (this.m_limitState != b2Joint.e_atUpperLimit)
				{
					this.m_limitForce = 0.0;
				}
				this.m_limitState = b2Joint.e_atUpperLimit;
			}
			else
			{
				this.m_limitState = b2Joint.e_inactiveLimit;
				this.m_limitForce = 0.0;
			}
		}
		else
		{
			this.m_limitForce = 0.0;
		}
		
		
		if (step.warmStarting)
		{
			
			b1.m_linearVelocity.x -= step.dt * invMass1 * this.m_pivotForce.x;
			b1.m_linearVelocity.y -= step.dt * invMass1 * this.m_pivotForce.y;
			
			b1.m_angularVelocity -= step.dt * invI1 * ((r1X * this.m_pivotForce.y - r1Y * this.m_pivotForce.x) + this.m_motorForce + this.m_limitForce);
			
			
			b2.m_linearVelocity.x += step.dt * invMass2 * this.m_pivotForce.x;
			b2.m_linearVelocity.y += step.dt * invMass2 * this.m_pivotForce.y;
			
			b2.m_angularVelocity += step.dt * invI2 * ((r2X * this.m_pivotForce.y - r2Y * this.m_pivotForce.x) + this.m_motorForce + this.m_limitForce);
		}
		else{
			this.m_pivotForce.SetZero();
			this.m_motorForce = 0.0;
			this.m_limitForce = 0.0;
		}
		
		this.m_limitPositionImpulse = 0.0;
	}
  SolveVelocityConstraints(step) {
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var tMat = null;
		var tX = NaN;
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		var oldLimitForce = NaN;
		
		
		
		var pivotCdotX = b2.m_linearVelocity.x + (-b2.m_angularVelocity * r2Y) - b1.m_linearVelocity.x - (-b1.m_angularVelocity * r1Y);
		var pivotCdotY = b2.m_linearVelocity.y + (b2.m_angularVelocity * r2X) - b1.m_linearVelocity.y - (b1.m_angularVelocity * r1X);
		
		
		var pivotForceX = -step.inv_dt * (this.m_pivotMass.col1.x * pivotCdotX + this.m_pivotMass.col2.x * pivotCdotY);
		var pivotForceY = -step.inv_dt * (this.m_pivotMass.col1.y * pivotCdotX + this.m_pivotMass.col2.y * pivotCdotY);
		this.m_pivotForce.x += pivotForceX;
		this.m_pivotForce.y += pivotForceY;
		
		
		var PX = step.dt * pivotForceX;
		var PY = step.dt * pivotForceY;
		
		
		b1.m_linearVelocity.x -= b1.m_invMass * PX;
		b1.m_linearVelocity.y -= b1.m_invMass * PY;
		
		b1.m_angularVelocity -= b1.m_invI * (r1X * PY - r1Y * PX);
		
		
		b2.m_linearVelocity.x += b2.m_invMass * PX;
		b2.m_linearVelocity.y += b2.m_invMass * PY;
		
		b2.m_angularVelocity += b2.m_invI * (r2X * PY - r2Y * PX);
		
		if (this.m_enableMotor && this.m_limitState != b2Joint.e_equalLimits)
		{
			var motorCdot = b2.m_angularVelocity - b1.m_angularVelocity - this.m_motorSpeed;
			var motorForce = -step.inv_dt * this.m_motorMass * motorCdot;
			var oldMotorForce = this.m_motorForce;
			this.m_motorForce = b2Math.b2Clamp(this.m_motorForce + motorForce, -this.m_maxMotorTorque, this.m_maxMotorTorque);
			motorForce = this.m_motorForce - oldMotorForce;
			
			b1.m_angularVelocity -= b1.m_invI * step.dt * motorForce;
			b2.m_angularVelocity += b2.m_invI * step.dt * motorForce;
		}
		
		if (this.m_enableLimit && this.m_limitState != b2Joint.e_inactiveLimit)
		{
			var limitCdot = b2.m_angularVelocity - b1.m_angularVelocity;
			var limitForce = -step.inv_dt * this.m_motorMass * limitCdot;
			
			if (this.m_limitState == b2Joint.e_equalLimits)
			{
				this.m_limitForce += limitForce;
			}
			else if (this.m_limitState == b2Joint.e_atLowerLimit)
			{
				oldLimitForce = this.m_limitForce;
				this.m_limitForce = b2Math.b2Max(this.m_limitForce + limitForce, 0.0);
				limitForce = this.m_limitForce - oldLimitForce;
			}
			else if (this.m_limitState == b2Joint.e_atUpperLimit)
			{
				oldLimitForce = this.m_limitForce;
				this.m_limitForce = b2Math.b2Min(this.m_limitForce + limitForce, 0.0);
				limitForce = this.m_limitForce - oldLimitForce;
			}
			
			b1.m_angularVelocity -= b1.m_invI * step.dt * limitForce;
			b2.m_angularVelocity += b2.m_invI * step.dt * limitForce;
		}
	}
  SolvePositionConstraints() {
		
		var oldLimitImpulse = NaN;
		var limitC = NaN;
		
		var b1 = this.m_body1;
		var b2 = this.m_body2;
		
		var positionError = 0.0;
		
		var tMat = null;
		
		
		
		tMat = b1.m_xf.R;
		var r1X = this.m_localAnchor1.x - b1.m_sweep.localCenter.x;
		var r1Y = this.m_localAnchor1.y - b1.m_sweep.localCenter.y;
		var tX = (tMat.col1.x * r1X + tMat.col2.x * r1Y);
		r1Y = (tMat.col1.y * r1X + tMat.col2.y * r1Y);
		r1X = tX;
		
		tMat = b2.m_xf.R;
		var r2X = this.m_localAnchor2.x - b2.m_sweep.localCenter.x;
		var r2Y = this.m_localAnchor2.y - b2.m_sweep.localCenter.y;
		tX =  (tMat.col1.x * r2X + tMat.col2.x * r2Y);
		r2Y = (tMat.col1.y * r2X + tMat.col2.y * r2Y);
		r2X = tX;
		
		
		var p1X = b1.m_sweep.c.x + r1X;
		var p1Y = b1.m_sweep.c.y + r1Y;
		
		var p2X = b2.m_sweep.c.x + r2X;
		var p2Y = b2.m_sweep.c.y + r2Y;
		
		
		var ptpCX = p2X - p1X;
		var ptpCY = p2Y - p1Y;
		
		
		positionError = Math.sqrt(ptpCX*ptpCX + ptpCY*ptpCY);
		
		
		
		
		
		
		var invMass1 = b1.m_invMass;
		var invMass2 = b2.m_invMass;
		
		var invI1 = b1.m_invI;
		var invI2 = b2.m_invI;
		
		
		this.K1.col1.x = invMass1 + invMass2;	this.K1.col2.x = 0.0;
		this.K1.col1.y = 0.0;					this.K1.col2.y = invMass1 + invMass2;
		
		
		this.K2.col1.x =  invI1 * r1Y * r1Y;	this.K2.col2.x = -invI1 * r1X * r1Y;
		this.K2.col1.y = -invI1 * r1X * r1Y;	this.K2.col2.y =  invI1 * r1X * r1X;
		
		
		this.K3.col1.x =  invI2 * r2Y * r2Y;		this.K3.col2.x = -invI2 * r2X * r2Y;
		this.K3.col1.y = -invI2 * r2X * r2Y;		this.K3.col2.y =  invI2 * r2X * r2X;
		
		
		this.K.SetM(this.K1);
		this.K.AddM(this.K2);
		this.K.AddM(this.K3);
		
		this.K.Solve(b2RevoluteJoint.tImpulse, -ptpCX, -ptpCY);
		var impulseX = b2RevoluteJoint.tImpulse.x;
		var impulseY = b2RevoluteJoint.tImpulse.y;
		
		
		b1.m_sweep.c.x -= b1.m_invMass * impulseX;
		b1.m_sweep.c.y -= b1.m_invMass * impulseY;
		
		b1.m_sweep.a -= b1.m_invI * (r1X * impulseY - r1Y * impulseX);
		
		
		b2.m_sweep.c.x += b2.m_invMass * impulseX;
		b2.m_sweep.c.y += b2.m_invMass * impulseY;
		
		b2.m_sweep.a += b2.m_invI * (r2X * impulseY - r2Y * impulseX);
		
		b1.SynchronizeTransform();
		b2.SynchronizeTransform();
		
		
		
		var angularError = 0.0;
		
		if (this.m_enableLimit && this.m_limitState != b2Joint.e_inactiveLimit)
		{
			var angle = b2.m_sweep.a - b1.m_sweep.a - this.m_referenceAngle;
			var limitImpulse = 0.0;
			
			if (this.m_limitState == b2Joint.e_equalLimits)
			{
				
				limitC = b2Math.b2Clamp(angle, -b2Settings.b2_maxAngularCorrection, b2Settings.b2_maxAngularCorrection);
				limitImpulse = -this.m_motorMass * limitC;
				angularError = b2Math.b2Abs(limitC);
			}
			else if (this.m_limitState == b2Joint.e_atLowerLimit)
			{
				limitC = angle - this.m_lowerAngle;
				angularError = b2Math.b2Max(0.0, -limitC);
				
				
				limitC = b2Math.b2Clamp(limitC + b2Settings.b2_angularSlop, -b2Settings.b2_maxAngularCorrection, 0.0);
				limitImpulse = -this.m_motorMass * limitC;
				oldLimitImpulse = this.m_limitPositionImpulse;
				this.m_limitPositionImpulse = b2Math.b2Max(this.m_limitPositionImpulse + limitImpulse, 0.0);
				limitImpulse = this.m_limitPositionImpulse - oldLimitImpulse;
			}
			else if (this.m_limitState == b2Joint.e_atUpperLimit)
			{
				limitC = angle - this.m_upperAngle;
				angularError = b2Math.b2Max(0.0, limitC);
				
				
				limitC = b2Math.b2Clamp(limitC - b2Settings.b2_angularSlop, 0.0, b2Settings.b2_maxAngularCorrection);
				limitImpulse = -this.m_motorMass * limitC;
				oldLimitImpulse = this.m_limitPositionImpulse;
				this.m_limitPositionImpulse = b2Math.b2Min(this.m_limitPositionImpulse + limitImpulse, 0.0);
				limitImpulse = this.m_limitPositionImpulse - oldLimitImpulse;
			}
			
			b1.m_sweep.a -= b1.m_invI * limitImpulse;
			b2.m_sweep.a += b2.m_invI * limitImpulse;
			
			b1.SynchronizeTransform();
			b2.SynchronizeTransform();
		}
		
		return positionError <= b2Settings.b2_linearSlop && angularError <= b2Settings.b2_angularSlop;
	}
}
class b2RevoluteJointDef extends b2JointDef {
  localAnchor1 = new b2Vec2();
  localAnchor2 = new b2Vec2();
  referenceAngle = NaN;
  enableLimit = false;
  lowerAngle = NaN;
  upperAngle = NaN;
  enableMotor = false;
  motorSpeed = NaN;
  maxMotorTorque = NaN;
  constructor() {super();

		this.type = b2Joint.e_revoluteJoint;
		this.localAnchor1.Set(0.0, 0.0);
		this.localAnchor2.Set(0.0, 0.0);
		this.referenceAngle = 0.0;
		this.lowerAngle = 0.0;
		this.upperAngle = 0.0;
		this.maxMotorTorque = 0.0;
		this.motorSpeed = 0.0;
		this.enableLimit = false;
		this.enableMotor = false;
	}
  Initialize(b1, b2, anchor) {
		this.body1 = b1;
		this.body2 = b2;
		this.localAnchor1 = this.body1.GetLocalPoint(anchor);
		this.localAnchor2 = this.body2.GetLocalPoint(anchor);
		this.referenceAngle = this.body2.GetAngle() - this.body1.GetAngle();
	}
}
class b2Segment {
  p1 = new b2Vec2();
  p2 = new b2Vec2();
  TestSegment(lambda, normal, segment, maxLambda) {
		
		var s = segment.p1;
		
		var rX = segment.p2.x - s.x;
		var rY = segment.p2.y - s.y;
		
		var dX = this.p2.x - this.p1.x;
		var dY = this.p2.y - this.p1.y;
		
		var nX = dY;
		var nY = -dX;
		
		var k_slop = 100.0 * Number.MIN_VALUE;
		
		var denom = -(rX*nX + rY*nY);
		
		
		if (denom > k_slop)
		{
			
			
			var bX = s.x - this.p1.x;
			var bY = s.y - this.p1.y;
			
			var a = (bX*nX + bY*nY);
			
			if (0.0 <= a && a <= maxLambda * denom)
			{
				var mu2 = -rY * bY + rY * bX;
				
				
				if (-k_slop * denom <= mu2 && mu2 <= denom * (1.0 + k_slop))
				{
					a /= denom;
					
					var nLen = Math.sqrt(nX*nX + nY*nY);
					nX /= nLen;
					nY /= nLen;
					
					lambda[0] = a;
					
					normal.Set(nX, nY);
					return true;
				}
			}
		}
		
		return false;
	}
}
class b2Settings {
  static b2Assert(a) {
		if (!a){
			var nullVec = null;
			nullVec.x++;
		}
	}
}
class b2Sweep {
  localCenter = new b2Vec2();
  c0 = new b2Vec2;
  c = new b2Vec2();
  a0 = NaN;
  a = NaN;
  t0 = NaN;
  GetXForm(xf, t) {
		
		
		if (1.0 - this.t0 > Number.MIN_VALUE)
		{
			var alpha = (t - this.t0) / (1.0 - this.t0);
			xf.position.x = (1.0 - alpha) * this.c0.x + alpha * this.c.x;
			xf.position.y = (1.0 - alpha) * this.c0.y + alpha * this.c.y;
			var angle = (1.0 - alpha) * this.a0 + alpha * this.a;
			xf.R.Set(angle);
		}
		else
		{
			xf.position.SetV(this.c);
			xf.R.Set(this.a);
		}
		
		
		
		var tMat = xf.R;
		xf.position.x -= (tMat.col1.x * this.localCenter.x + tMat.col2.x * this.localCenter.y);
		xf.position.y -= (tMat.col1.y * this.localCenter.x + tMat.col2.y * this.localCenter.y);
		
	}
  Advance(t) {
		if (this.t0 < t && 1.0 - this.t0 > Number.MIN_VALUE)
		{
			var alpha = (t - this.t0) / (1.0 - this.t0);
			
			this.c0.x = (1.0 - alpha) * this.c0.x + alpha * this.c.x;
			this.c0.y = (1.0 - alpha) * this.c0.y + alpha * this.c.y;
			this.a0 = (1.0 - alpha) * this.a0 + alpha * this.a;
			this.t0 = t;
		}
	}
}
class b2TimeOfImpact {
  static TimeOfImpact(shape1, sweep1, shape2, sweep2) {
	var math1 = NaN;
	var math2 = NaN;
	
	var r1 = shape1.m_sweepRadius;
	var r2 = shape2.m_sweepRadius;

	
	

	var t0 = sweep1.t0;
	
	var v1X = sweep1.c.x - sweep1.c0.x;
	var v1Y = sweep1.c.y - sweep1.c0.y;
	
	var v2X = sweep2.c.x - sweep2.c0.x;
	var v2Y = sweep2.c.y - sweep2.c0.y;
	var omega1 = sweep1.a - sweep1.a0;
	var omega2 = sweep2.a - sweep2.a0;

	var alpha = 0.0;

	var p1 = b2TimeOfImpact.s_p1;
	var p2 = b2TimeOfImpact.s_p2;
	var k_maxIterations = int(20);	
	var iter = int(0);
	
	var normalX = 0.0;
	var normalY = 0.0;
	var distance = 0.0;
	var targetDistance = 0.0;
	for(;;)
	{
		var t = (1.0 - alpha) * t0 + alpha;
		
		var xf1 = b2TimeOfImpact.s_xf1;
		var xf2 = b2TimeOfImpact.s_xf2;
		sweep1.GetXForm(xf1, t);
		sweep2.GetXForm(xf2, t);
		
		
		distance = b2Distance.Distance(p1, p2, shape1, xf1, shape2, xf2);
		
		if (iter == 0)
		{
			
			
			if (distance > 2.0 * b2Settings.b2_toiSlop)
			{
				targetDistance = 1.5 * b2Settings.b2_toiSlop;
			}
			else
			{
				
				math1 = 0.05 * b2Settings.b2_toiSlop;
				math2 = distance - 0.5 * b2Settings.b2_toiSlop;
				targetDistance = math1 > math2 ? math1 : math2;
			}
		}
		
		if (distance - targetDistance < 0.05 * b2Settings.b2_toiSlop || iter == k_maxIterations)
		{
			break;
		}
		
		
		normalX = p2.x - p1.x;
		normalY = p2.y - p1.y;
		
		var nLen = Math.sqrt(normalX*normalX + normalY*normalY);
		normalX /= nLen;
		normalY /= nLen;
		
		
		
		var approachVelocityBound = (normalX*(v1X - v2X) + normalY*(v1Y - v2Y))
											+ (omega1 < 0 ? -omega1 : omega1) * r1 
											+ (omega2 < 0 ? -omega2 : omega2) * r2;
		
		if (approachVelocityBound == 0)
		{
			alpha = 1.0;
			break;
		}
		
		
		var dAlpha = (distance - targetDistance) / approachVelocityBound;
		
		var newAlpha = alpha + dAlpha;
		
		
		if (newAlpha < 0.0 || 1.0 < newAlpha)
		{
			alpha = 1.0;
			break;
		}
		
		
		if (newAlpha < (1.0 + 100.0 * Number.MIN_VALUE) * alpha)
		{
			break;
		}
		
		alpha = newAlpha;
		
		++iter;
	}

	return alpha;
}
}
class b2TimeStep {
  dt = NaN;
  inv_dt = NaN;
  dtRatio = NaN;
  maxIterations = 0;
  warmStarting = false;
  positionCorrection = false;
}
class b2Vec2 {
  x = NaN;
  y = NaN;
  constructor(x_ =0, y_ =0) {this.x=x_; this.y=y_;}
  SetZero() { this.x = 0.0; this.y = 0.0; }
  Set(x_ =0, y_ =0) {this.x=x_; this.y=y_;}
  SetV(v) {this.x=v.x; this.y=v.y;}
  Negative() { return new b2Vec2(-this.x, -this.y); }
  static Make(x_, y_) {
		return new b2Vec2(x_, y_);
	}
  Copy() {
		return new b2Vec2(this.x,this.y);
	}
  Add(v) {
		this.x += v.x; this.y += v.y;
	}
  Subtract(v) {
		this.x -= v.x; this.y -= v.y;
	}
  Multiply(a) {
		this.x *= a; this.y *= a;
	}
  MulM(A) {
		var tX = this.x;
		this.x = A.col1.x * tX + A.col2.x * this.y;
		this.y = A.col1.y * tX + A.col2.y * this.y;
	}
  MulTM(A) {
		var tX = b2Math.b2Dot(this, A.col1);
		this.y = b2Math.b2Dot(this, A.col2);
		this.x = tX;
	}
  CrossVF(s) {
		var tX = this.x;
		this.x = s * this.y;
		this.y = -s * tX;
	}
  CrossFV(s) {
		var tX = this.x;
		this.x = -s * this.y;
		this.y = s * tX;
	}
  MinV(b) {
		this.x = this.x < b.x ? this.x : b.x;
		this.y = this.y < b.y ? this.y : b.y;
	}
  MaxV(b) {
		this.x = this.x > b.x ? this.x : b.x;
		this.y = this.y > b.y ? this.y : b.y;
	}
  Abs() {
		if (this.x < 0) this.x = -this.x;
		if (this.y < 0) this.y = -this.y;
	}
  Length() {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}
  LengthSquared() {
		return (this.x * this.x + this.y * this.y);
	}
  Normalize() {
		var length = Math.sqrt(this.x * this.x + this.y * this.y);
		if (length < Number.MIN_VALUE)
		{
			return 0.0;
		}
		var invLength = 1.0 / length;
		this.x *= invLength;
		this.y *= invLength;
		
		return length;
	}
  IsValid() {
		return b2Math.b2IsValid(this.x) && b2Math.b2IsValid(this.y);
	}
}
class b2World {
  m_blockAllocator = undefined;
  m_stackAllocator = undefined;
  m_lock = false;
  m_broadPhase = null;
  m_contactManager = new b2ContactManager();
  m_bodyList = null;
  m_jointList = null;
  m_contactList = null;
  m_bodyCount = 0;
  m_contactCount = 0;
  m_jointCount = 0;
  m_gravity = null;
  m_allowSleep = false;
  m_groundBody = null;
  m_destructionListener = null;
  m_boundaryListener = null;
  m_contactFilter = null;
  m_contactListener = null;
  m_debugDraw = null;
  m_inv_dt0 = NaN;
  m_positionIterationCount = 0;
  constructor(worldAABB, gravity, doSleep) {
		
		this.m_destructionListener = null;
		this.m_boundaryListener = null;
		this.m_contactFilter = b2ContactFilter.b2_defaultFilter;
		this.m_contactListener = null;
		this.m_debugDraw = null;
		
		this.m_bodyList = null;
		this.m_contactList = null;
		this.m_jointList = null;
		
		this.m_bodyCount = 0;
		this.m_contactCount = 0;
		this.m_jointCount = 0;
		
		b2World.m_positionCorrection = true;
		b2World.m_warmStarting = true;
		b2World.m_continuousPhysics = true;
		
		this.m_allowSleep = doSleep;
		this.m_gravity = gravity;
		
		this.m_lock = false;
		
		this.m_inv_dt0 = 0.0;
		
		this.m_contactManager.m_world = this;
		
		this.m_broadPhase = new b2BroadPhase(worldAABB, this.m_contactManager);
		
		var bd = new b2BodyDef();
		this.m_groundBody = this.CreateBody(bd);
	}
  SetDestructionListener(listener) {
		this.m_destructionListener = listener;
	}
  SetBoundaryListener(listener) {
		this.m_boundaryListener = listener;
	}
  SetContactFilter(filter) {
		this.m_contactFilter = filter;
	}
  SetContactListener(listener) {
		this.m_contactListener = listener;
	}
  SetDebugDraw(debugDraw) {
		this.m_debugDraw = debugDraw;
	}
  Validate() {
		this.m_broadPhase.Validate();
	}
  GetProxyCount() {
		return this.m_broadPhase.m_proxyCount;
	}
  GetPairCount() {
		return this.m_broadPhase.m_pairManager.m_pairCount;
	}
  CreateBody(def) {
		
		
		if (this.m_lock == true)
		{
			return null;
		}
		
		
		var b = new b2Body(def, this);
		
		
		b.m_prev = null;
		b.m_next = this.m_bodyList;
		if (this.m_bodyList)
		{
			this.m_bodyList.m_prev = b;
		}
		this.m_bodyList = b;
		++this.m_bodyCount;
		
		return b;
		
	}
  DestroyBody(b) {
		
		
		
		if (this.m_lock == true)
		{
			return;
		}
		
		
		var jn = b.m_jointList;
		while (jn)
		{
			var jn0 = jn;
			jn = jn.next;
			
			if (this.m_destructionListener)
			{
				this.m_destructionListener.SayGoodbyeJoint(jn0.joint);
			}
			
			this.DestroyJoint(jn0.joint);
		}
		
		
		
		var s = b.m_shapeList;
		while (s)
		{
			var s0 = s;
			s = s.m_next;
			
			if (this.m_destructionListener)
			{
				this.m_destructionListener.SayGoodbyeShape(s0);
			}
			
			s0.DestroyProxy(this.m_broadPhase);
			b2Shape.Destroy(s0, this.m_blockAllocator);
		}
		
		
		if (b.m_prev)
		{
			b.m_prev.m_next = b.m_next;
		}
		
		if (b.m_next)
		{
			b.m_next.m_prev = b.m_prev;
		}
		
		if (b == this.m_bodyList)
		{
			this.m_bodyList = b.m_next;
		}
		
		--this.m_bodyCount;
		
		
		
	}
  CreateJoint(def) {
		
		
		
		var j = b2Joint.Create(def, this.m_blockAllocator);
		
		
		j.m_prev = null;
		j.m_next = this.m_jointList;
		if (this.m_jointList)
		{
			this.m_jointList.m_prev = j;
		}
		this.m_jointList = j;
		++this.m_jointCount;
		
		
		j.m_node1.joint = j;
		j.m_node1.other = j.m_body2;
		j.m_node1.prev = null;
		j.m_node1.next = j.m_body1.m_jointList;
		if (j.m_body1.m_jointList) j.m_body1.m_jointList.prev = j.m_node1;
		j.m_body1.m_jointList = j.m_node1;
		
		j.m_node2.joint = j;
		j.m_node2.other = j.m_body1;
		j.m_node2.prev = null;
		j.m_node2.next = j.m_body2.m_jointList;
		if (j.m_body2.m_jointList) j.m_body2.m_jointList.prev = j.m_node2;
		j.m_body2.m_jointList = j.m_node2;
		
		
		if (def.collideConnected == false)
		{
			
			var b = def.body1.m_shapeCount < def.body2.m_shapeCount ? def.body1 : def.body2;
			for (var s = b.m_shapeList; s; s = s.m_next)
			{
				s.RefilterProxy(this.m_broadPhase, b.m_xf);
			}
		}
		
		return j;
		
	}
  DestroyJoint(j) {
		
		
		
		var collideConnected = j.m_collideConnected;
		
		
		if (j.m_prev)
		{
			j.m_prev.m_next = j.m_next;
		}
		
		if (j.m_next)
		{
			j.m_next.m_prev = j.m_prev;
		}
		
		if (j == this.m_jointList)
		{
			this.m_jointList = j.m_next;
		}
		
		
		var body1 = j.m_body1;
		var body2 = j.m_body2;
		
		
		body1.WakeUp();
		body2.WakeUp();
		
		
		if (j.m_node1.prev)
		{
			j.m_node1.prev.next = j.m_node1.next;
		}
		
		if (j.m_node1.next)
		{
			j.m_node1.next.prev = j.m_node1.prev;
		}
		
		if (j.m_node1 == body1.m_jointList)
		{
			body1.m_jointList = j.m_node1.next;
		}
		
		j.m_node1.prev = null;
		j.m_node1.next = null;
		
		
		if (j.m_node2.prev)
		{
			j.m_node2.prev.next = j.m_node2.next;
		}
		
		if (j.m_node2.next)
		{
			j.m_node2.next.prev = j.m_node2.prev;
		}
		
		if (j.m_node2 == body2.m_jointList)
		{
			body2.m_jointList = j.m_node2.next;
		}
		
		j.m_node2.prev = null;
		j.m_node2.next = null;
		
		b2Joint.Destroy(j, this.m_blockAllocator);
		
		
		--this.m_jointCount;
		
		
		if (collideConnected == false)
		{
			
			var b = body1.m_shapeCount < body2.m_shapeCount ? body1 : body2;
			for (var s = b.m_shapeList; s; s = s.m_next)
			{
				s.RefilterProxy(this.m_broadPhase, b.m_xf);
			}
		}
		
	}
  Refilter(shape) {
		shape.RefilterProxy(this.m_broadPhase, shape.m_body.m_xf);
	}
  SetWarmStarting(flag) { b2World.m_warmStarting = flag; }
  SetPositionCorrection(flag) { b2World.m_positionCorrection = flag; }
  SetContinuousPhysics(flag) { b2World.m_continuousPhysics = flag; }
  GetBodyCount() {
		return this.m_bodyCount;
	}
  GetJointCount() {
		return this.m_jointCount;
	}
  GetContactCount() {
		return this.m_contactCount;
	}
  SetGravity(gravity) {
		this.m_gravity = gravity;
	}
  GetGroundBody() {
		return this.m_groundBody;
	}
  Step(dt, iterations) {iterations = int(iterations);
		
		this.m_lock = true;
		
		var step = new b2TimeStep();
		step.dt = dt;
		step.maxIterations	= iterations;
		if (dt > 0.0)
		{
			step.inv_dt = 1.0 / dt;
		}
		else
		{
			step.inv_dt = 0.0;
		}
		
		step.dtRatio = this.m_inv_dt0 * dt;
		
		step.positionCorrection = b2World.m_positionCorrection;
		step.warmStarting = b2World.m_warmStarting;
		
		
		this.m_contactManager.Collide();
		
		
		if (step.dt > 0.0)
		{
			this.Solve(step);
		}
		
		
		if (b2World.m_continuousPhysics && step.dt > 0.0)
		{
			this.SolveTOI(step);
		}
		
		
		this.DrawDebugData();
		
		this.m_inv_dt0 = step.inv_dt;
		this.m_lock = false;
	}
  Query(aabb, shapes, maxCount) {maxCount = int(maxCount);
		
		
		var results = new Array(maxCount);
		
		var count = int(this.m_broadPhase.QueryAABB(aabb, results, maxCount));
		
		for (var i = int(0); i < count; ++i)
		{
			shapes[i] = results[i];
		}
		
		
		return count;
		
	}
  GetBodyList() {
		return this.m_bodyList;
	}
  GetJointList() {
		return this.m_jointList;
	}
  Solve(step) {
		
		var b = null;
		
		this.m_positionIterationCount = 0;
		
		
		var island = new b2Island(this.m_bodyCount, this.m_contactCount, this.m_jointCount, this.m_stackAllocator, this.m_contactListener);
		
		
		for (b = this.m_bodyList; b; b = b.m_next)
		{
			b.m_flags &= ~b2Body.e_islandFlag;
		}
		for (var c = this.m_contactList; c; c = c.m_next)
		{
			c.m_flags &= ~b2Contact.e_islandFlag;
		}
		for (var j = this.m_jointList; j; j = j.m_next)
		{
			j.m_islandFlag = false;
		}
		
		
		var stackSize = int(this.m_bodyCount);
		
		var stack = new Array(stackSize);
		for (var seed = this.m_bodyList; seed; seed = seed.m_next)
		{
			if (seed.m_flags & (b2Body.e_islandFlag | b2Body.e_sleepFlag | b2Body.e_frozenFlag))
			{
				continue;
			}
			
			if (seed.IsStatic())
			{
				continue;
			}
			
			
			island.Clear();
			var stackCount = int(0);
			stack[stackCount++] = seed;
			seed.m_flags |= b2Body.e_islandFlag;
			
			
			while (stackCount > 0)
			{
				
				b = stack[--stackCount];
				island.AddBody(b);
				
				
				b.m_flags &= ~b2Body.e_sleepFlag;
				
				
				
				if (b.IsStatic())
				{
					continue;
				}
				
				var other = null;
				
				for (var cn = b.m_contactList; cn; cn = cn.next)
				{
					
					if (cn.contact.m_flags & (b2Contact.e_islandFlag | b2Contact.e_nonSolidFlag))
					{
						continue;
					}
					
					
					if (cn.contact.m_manifoldCount == 0)
					{
						continue;
					}
					
					island.AddContact(cn.contact);
					cn.contact.m_flags |= b2Contact.e_islandFlag;
					
					
					other = cn.other;
					
					
					if (other.m_flags & b2Body.e_islandFlag)
					{
						continue;
					}
					
					
					stack[stackCount++] = other;
					other.m_flags |= b2Body.e_islandFlag;
				}
				
				
				for (var jn = b.m_jointList; jn; jn = jn.next)
				{
					if (jn.joint.m_islandFlag == true)
					{
						continue;
					}
					
					island.AddJoint(jn.joint);
					jn.joint.m_islandFlag = true;
					
					
					other = jn.other;
					if (other.m_flags & b2Body.e_islandFlag)
					{
						continue;
					}
					
					
					stack[stackCount++] = other;
					other.m_flags |= b2Body.e_islandFlag;
				}
			}
			
			island.Solve(step, this.m_gravity, b2World.m_positionCorrection, this.m_allowSleep);
			for (var qi = 0; qi < island.m_bodyCount; ++qi)
			{
				var qb = island.m_bodies[qi], qv = qb.m_linearVelocity;
				if (qb.ovx === qb.ovx) qv.x = qb.ovx;
				if (qb.ovy === qb.ovy) qv.y = qb.ovy;
				if (qb.mxx === qb.mxx && Math.abs(qv.x) > qb.mxx) qv.x = qv.x < 0 ? -qb.mxx : qb.mxx;
				if (qb.mxy === qb.mxy && Math.abs(qv.y) > qb.mxy) qv.y = qv.y < 0 ? -qb.mxy : qb.mxy;
			}
			
			if (island.m_positionIterationCount > this.m_positionIterationCount) {
				this.m_positionIterationCount = island.m_positionIterationCount;
			}
			
			
			for (var i = int(0); i < island.m_bodyCount; ++i)
			{
				
				b = island.m_bodies[i];
				if (b.IsStatic())
				{
					b.m_flags &= ~b2Body.e_islandFlag;
				}
			}
		}
		
		
		
		
		for (b = this.m_bodyList; b; b = b.m_next)
		{
			if (b.m_flags & (b2Body.e_sleepFlag | b2Body.e_frozenFlag))
			{
				continue;
			}
			
			if (b.IsStatic())
			{
				continue;
			}
			
			
			
			
			var inRange = b.SynchronizeShapes();
			
			
			if (inRange == false && this.m_boundaryListener != null)
			{
				this.m_boundaryListener.Violation(b);
			}
		}
		
		
		
		this.m_broadPhase.Commit();
		
	}
  SolveTOI(step) {
		
		var b = null;
		var s1 = null;
		var s2 = null;
		var b1 = null;
		var b2 = null;
		var cn = null;
		
		
		var island = new b2Island(this.m_bodyCount, b2Settings.b2_maxTOIContactsPerIsland, 0, this.m_stackAllocator, this.m_contactListener);
		var stackSize = int(this.m_bodyCount);
		
		
		var stack = new Array(stackSize);
		
		for (b = this.m_bodyList; b; b = b.m_next)
		{
			b.m_flags &= ~b2Body.e_islandFlag;
			b.m_sweep.t0 = 0.0;
		}
		
		var c = null;
		for (c = this.m_contactList; c; c = c.m_next)
		{
			
			c.m_flags &= ~(b2Contact.e_toiFlag | b2Contact.e_islandFlag);
		}
		
		
		for (;;)
		{
			
			var minContact = null;
			var minTOI = 1.0;
			
			for (c = this.m_contactList; c; c = c.m_next)
			{
				if (c.m_flags & (b2Contact.e_slowFlag | b2Contact.e_nonSolidFlag))
				{
					continue;
				}
				
				
				
				var toi = 1.0;
				if (c.m_flags & b2Contact.e_toiFlag)
				{
					
					toi = c.m_toi;
				}
				else
				{
					
					s1 = c.m_shape1;
					s2 = c.m_shape2;
					b1 = s1.m_body;
					b2 = s2.m_body;
					
					if ((b1.IsStatic() || b1.IsSleeping()) && (b2.IsStatic() || b2.IsSleeping()))
					{
						continue;
					}
					
					
					var t0 = b1.m_sweep.t0;
					
					if (b1.m_sweep.t0 < b2.m_sweep.t0)
					{
						t0 = b2.m_sweep.t0;
						b1.m_sweep.Advance(t0);
					}
					else if (b2.m_sweep.t0 < b1.m_sweep.t0)
					{
						t0 = b1.m_sweep.t0;
						b2.m_sweep.Advance(t0);
					}
					
					
					
					
					toi = b2TimeOfImpact.TimeOfImpact(c.m_shape1, b1.m_sweep, c.m_shape2, b2.m_sweep);
					
					
					if (toi > 0.0 && toi < 1.0)
					{
						
						toi = (1.0 - toi) * t0 + toi;
						if (toi > 1) toi = 1;
					}
					
					
					c.m_toi = toi;
					c.m_flags |= b2Contact.e_toiFlag;
				}
				
				if (Number.MIN_VALUE < toi && toi < minTOI)
				{
					
					minContact = c;
					minTOI = toi;
				}
			}
			
			if (minContact == null || 1.0 - 100.0 * Number.MIN_VALUE < minTOI)
			{
				
				break;
			}
			
			
			s1 = minContact.m_shape1;
			s2 = minContact.m_shape2;
			b1 = s1.m_body;
			b2 = s2.m_body;
			b1.Advance(minTOI);
			b2.Advance(minTOI);
			
			
			minContact.Update(this.m_contactListener);
			minContact.m_flags &= ~b2Contact.e_toiFlag;
			
			if (minContact.m_manifoldCount == 0)
			{
				
				
				continue;
			}
			
			
			var seed = b1;
			if (seed.IsStatic())
			{
				seed = b2;
			}
			
			
			island.Clear();
			var stackCount = int(0);
			stack[stackCount++] = seed;
			seed.m_flags |= b2Body.e_islandFlag;
			
			
			while (stackCount > 0)
			{
				
				b = stack[--stackCount];
				island.AddBody(b);
				
				
				b.m_flags &= ~b2Body.e_sleepFlag;
				
				
				
				if (b.IsStatic())
				{
					continue;
				}
				
				
				for (cn = b.m_contactList; cn; cn = cn.next)
				{
					
					if (island.m_contactCount == island.m_contactCapacity)
					{
						continue;
					}
					
					
					if (cn.contact.m_flags & (b2Contact.e_islandFlag | b2Contact.e_slowFlag | b2Contact.e_nonSolidFlag))
					{
						continue;
					}
					
					
					if (cn.contact.m_manifoldCount == 0)
					{
						continue;
					}
					
					island.AddContact(cn.contact);
					cn.contact.m_flags |= b2Contact.e_islandFlag;
					
					
					var other = cn.other;
					
					
					if (other.m_flags & b2Body.e_islandFlag)
					{
						continue;
					}
					
					
					if (other.IsStatic() == false)
					{
						other.Advance(minTOI);
						other.WakeUp();
					}
					
					
					stack[stackCount++] = other;
					other.m_flags |= b2Body.e_islandFlag;
				}
			}
			
			var subStep = new b2TimeStep();
			subStep.dt = (1.0 - minTOI) * step.dt;
			
			subStep.inv_dt = 1.0 / subStep.dt;
			subStep.maxIterations = step.maxIterations;
			
			island.SolveTOI(subStep);
			
			var i = 0;
			
			for (i = 0; i < island.m_bodyCount; ++i)
			{
				
				b = island.m_bodies[i];
				b.m_flags &= ~b2Body.e_islandFlag;
				
				if (b.m_flags & (b2Body.e_sleepFlag | b2Body.e_frozenFlag))
				{
					continue;
				}
				
				if (b.IsStatic())
				{
					continue;
				}
				
				
				
				
				var inRange = b.SynchronizeShapes();
				
				
				if (inRange == false && this.m_boundaryListener != null)
				{
					this.m_boundaryListener.Violation(b);
				}
				
				
				
				for (cn = b.m_contactList; cn; cn = cn.next)
				{
					cn.contact.m_flags &= ~b2Contact.e_toiFlag;
				}
			}
			
			for (i = 0; i < island.m_contactCount; ++i)
			{
				
				c = island.m_contacts[i];
				c.m_flags &= ~(b2Contact.e_toiFlag | b2Contact.e_islandFlag);
			}
			
			
			
			this.m_broadPhase.Commit();
		}
		
		
		
	}
  DrawJoint(joint) {
		
		var b1 = joint.m_body1;
		var b2 = joint.m_body2;
		var xf1 = b1.m_xf;
		var xf2 = b2.m_xf;
		var x1 = xf1.position;
		var x2 = xf2.position;
		var p1 = joint.GetAnchor1();
		var p2 = joint.GetAnchor2();
		
		
		var color = b2World.s_jointColor;
		
		switch (joint.m_type)
		{
		case b2Joint.e_distanceJoint:
			this.m_debugDraw.DrawSegment(p1, p2, color);
			break;
		
		case b2Joint.e_pulleyJoint:
			{
				var pulley = (joint);
				var s1 = pulley.GetGroundAnchor1();
				var s2 = pulley.GetGroundAnchor2();
				this.m_debugDraw.DrawSegment(s1, p1, color);
				this.m_debugDraw.DrawSegment(s2, p2, color);
				this.m_debugDraw.DrawSegment(s1, s2, color);
			}
			break;
		
		case b2Joint.e_mouseJoint:
			this.m_debugDraw.DrawSegment(p1, p2, color);
			break;
		
		default:
			if (b1 != this.m_groundBody)
				this.m_debugDraw.DrawSegment(x1, p1, color);
			this.m_debugDraw.DrawSegment(p1, p2, color);
			if (b2 != this.m_groundBody)
				this.m_debugDraw.DrawSegment(x2, p2, color);
		}
	}
  DrawShape(shape, xf, color, core) {
		
		var coreColor = b2World.s_coreColor;
		
		switch (shape.m_type)
		{
		case b2Shape.e_circleShape:
			{
				var circle = (shape);
				
				var center = b2Math.b2MulX(xf, circle.m_localPosition);
				var radius = circle.m_radius;
				var axis = xf.R.col1;
				
				this.m_debugDraw.DrawSolidCircle(center, radius, axis, color);
				
				if (core)
				{
					this.m_debugDraw.DrawCircle(center, radius - b2Settings.b2_toiSlop, coreColor);
				}
			}
			break;
		
		case b2Shape.e_polygonShape:
			{
				var i = 0;
				var poly = (shape);
				var vertexCount = int(poly.GetVertexCount());
				var localVertices = poly.GetVertices();
				
				
				var vertices = new Array(b2Settings.b2_maxPolygonVertices);
				
				for (i = 0; i < vertexCount; ++i)
				{
					vertices[i] = b2Math.b2MulX(xf, localVertices[i]);
				}
				
				this.m_debugDraw.DrawSolidPolygon(vertices, vertexCount, color);
				
				if (core)
				{
					var localCoreVertices = poly.GetCoreVertices();
					for (i = 0; i < vertexCount; ++i)
					{
						vertices[i] = b2Math.b2MulX(xf, localCoreVertices[i]);
					}
					this.m_debugDraw.DrawPolygon(vertices, vertexCount, coreColor);
				}
			}
			break;
		}
	}
  DrawDebugData() {
		
		if (this.m_debugDraw == null)
		{
			return;
		}
		
		this.m_debugDraw.m_sprite.graphics.clear();
		
		var flags = uint(this.m_debugDraw.GetFlags());
		
		var i = 0;
		var b = null;
		var s = null;
		var j = null;
		var bp = null;
		var invQ = new b2Vec2;
		var x1 = new b2Vec2;
		var x2 = new b2Vec2;
		var color = new b2Color(0,0,0);
		var xf = null;
		var b1 = new b2AABB();
		var b2 = new b2AABB();
		var vs = [new b2Vec2(), new b2Vec2(), new b2Vec2(), new b2Vec2()];
		
		if (flags & b2DebugDraw.e_shapeBit)
		{
			var core = (flags & b2DebugDraw.e_coreShapeBit) == b2DebugDraw.e_coreShapeBit;
			
			for (b = this.m_bodyList; b; b = b.m_next)
			{
				xf = b.m_xf;
				for (s = b.GetShapeList(); s; s = s.m_next)
				{
					if (b.IsStatic())
					{
						this.DrawShape(s, xf, new b2Color(0.5, 0.9, 0.5), core);
					}
					else if (b.IsSleeping())
					{
						this.DrawShape(s, xf, new b2Color(0.5, 0.5, 0.9), core);
					}
					else
					{
						this.DrawShape(s, xf, new b2Color(0.9, 0.9, 0.9), core);
					}
				}
			}
		}
		
		if (flags & b2DebugDraw.e_jointBit)
		{
			for (j = this.m_jointList; j; j = j.m_next)
			{
				
				
					this.DrawJoint(j);
				
			}
		}
		
		if (flags & b2DebugDraw.e_pairBit)
		{
			bp = this.m_broadPhase;
			
			invQ.Set(1.0 / bp.m_quantizationFactor.x, 1.0 / bp.m_quantizationFactor.y);
			
			color.Set(0.9, 0.9, 0.3);
			
			for (i = 0; i < b2Pair.b2_tableCapacity; ++i)
			{
				var index = uint(bp.m_pairManager.m_hashTable[i]);
				while (index != b2Pair.b2_nullPair)
				{
					var pair = bp.m_pairManager.m_pairs[ index ];
					var p1 = bp.m_proxyPool[ pair.proxyId1 ];
					var p2 = bp.m_proxyPool[ pair.proxyId2 ];
					
					
					b1.lowerBound.x = bp.m_worldAABB.lowerBound.x + invQ.x * bp.m_bounds[0][p1.lowerBounds[0]].value;
					b1.lowerBound.y = bp.m_worldAABB.lowerBound.y + invQ.y * bp.m_bounds[1][p1.lowerBounds[1]].value;
					b1.upperBound.x = bp.m_worldAABB.lowerBound.x + invQ.x * bp.m_bounds[0][p1.upperBounds[0]].value;
					b1.upperBound.y = bp.m_worldAABB.lowerBound.y + invQ.y * bp.m_bounds[1][p1.upperBounds[1]].value;
					b2.lowerBound.x = bp.m_worldAABB.lowerBound.x + invQ.x * bp.m_bounds[0][p2.lowerBounds[0]].value;
					b2.lowerBound.y = bp.m_worldAABB.lowerBound.y + invQ.y * bp.m_bounds[1][p2.lowerBounds[1]].value;
					b2.upperBound.x = bp.m_worldAABB.lowerBound.x + invQ.x * bp.m_bounds[0][p2.upperBounds[0]].value;
					b2.upperBound.y = bp.m_worldAABB.lowerBound.y + invQ.y * bp.m_bounds[1][p2.upperBounds[1]].value;
					
					
					x1.x = 0.5 * (b1.lowerBound.x + b1.upperBound.x);
					x1.y = 0.5 * (b1.lowerBound.y + b1.upperBound.y);
					
					x2.x = 0.5 * (b2.lowerBound.x + b2.upperBound.x);
					x2.y = 0.5 * (b2.lowerBound.y + b2.upperBound.y);
					
					this.m_debugDraw.DrawSegment(x1, x2, color);
					
					index = pair.next;
				}
			}
		}
		
		if (flags & b2DebugDraw.e_aabbBit)
		{
			bp = this.m_broadPhase;
			var worldLower = bp.m_worldAABB.lowerBound;
			var worldUpper = bp.m_worldAABB.upperBound;
			
			
			invQ.Set(1.0 / bp.m_quantizationFactor.x, 1.0 / bp.m_quantizationFactor.y);
			
			color.Set(0.9, 0.3, 0.9);
			for (i = 0; i < b2Settings.b2_maxProxies; ++i)
			{
				var p = bp.m_proxyPool[ i];
				if (p.IsValid() == false)
				{
					continue;
				}
				
				
				b1.lowerBound.x = worldLower.x + invQ.x * bp.m_bounds[0][p.lowerBounds[0]].value;
				b1.lowerBound.y = worldLower.y + invQ.y * bp.m_bounds[1][p.lowerBounds[1]].value;
				b1.upperBound.x = worldLower.x + invQ.x * bp.m_bounds[0][p.upperBounds[0]].value;
				b1.upperBound.y = worldLower.y + invQ.y * bp.m_bounds[1][p.upperBounds[1]].value;
				
				
				vs[0].Set(b1.lowerBound.x, b1.lowerBound.y);
				vs[1].Set(b1.upperBound.x, b1.lowerBound.y);
				vs[2].Set(b1.upperBound.x, b1.upperBound.y);
				vs[3].Set(b1.lowerBound.x, b1.upperBound.y);
				
				this.m_debugDraw.DrawPolygon(vs, 4, color);
			}
			
			
			vs[0].Set(worldLower.x, worldLower.y);
			vs[1].Set(worldUpper.x, worldLower.y);
			vs[2].Set(worldUpper.x, worldUpper.y);
			vs[3].Set(worldLower.x, worldUpper.y);
			this.m_debugDraw.DrawPolygon(vs, 4, new b2Color(0.3, 0.9, 0.9));
		}
		
		if (flags & b2DebugDraw.e_obbBit)
		{
			
			color.Set(0.5, 0.3, 0.5);
			
			for (b = this.m_bodyList; b; b = b.m_next)
			{
				xf = b.m_xf;
				for (s = b.GetShapeList(); s; s = s.m_next)
				{
					if (s.m_type != b2Shape.e_polygonShape)
					{
						continue;
					}
					
					var poly = (s);
					var obb = poly.GetOBB();
					var h = obb.extents;
					
					vs[0].Set(-h.x, -h.y);
					vs[1].Set( h.x, -h.y);
					vs[2].Set( h.x,  h.y);
					vs[3].Set(-h.x,  h.y);
					
					for (i = 0; i < 4; ++i)
					{
						
						var tMat = obb.R;
						var tVec = vs[i];
						var tX = NaN;
						tX      = obb.center.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
						vs[i].y = obb.center.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
						vs[i].x = tX;
						
						tMat = xf.R;
						tX      = xf.position.x + (tMat.col1.x * tVec.x + tMat.col2.x * tVec.y);
						vs[i].y = xf.position.y + (tMat.col1.y * tVec.x + tMat.col2.y * tVec.y);
						vs[i].x = tX;
					}
					
					this.m_debugDraw.DrawPolygon(vs, 4, color);
				}
			}
		}
		
		if (flags & b2DebugDraw.e_centerOfMassBit)
		{
			for (b = this.m_bodyList; b; b = b.m_next)
			{
				xf = b2World.s_xf;
				xf.R = b.m_xf.R;
				xf.position = b.GetWorldCenter();
				this.m_debugDraw.DrawXForm(xf);
			}
		}
	}
}
class b2XForm {
  position = new b2Vec2;
  R = new b2Mat22();
  constructor(pos =null, r =null) {
		if (pos){
			this.position.SetV(pos);
			this.R.SetM(r);

		}
	}
  Initialize(pos, r) {
		this.position.SetV(pos);
		this.R.SetM(r);
	}
  SetIdentity() {
		this.position.SetZero();
		this.R.SetIdentity();
	}
  Set(x) {

		this.position.SetV(x.position);

		this.R.SetM(x.R);

	}
}
const __post=[
()=>{b2Body.s_massData = new b2MassData();},
()=>{b2Body.s_xf1 = new b2XForm();},
()=>{b2Body.e_frozenFlag = 0x0002;},
()=>{b2Body.e_islandFlag = 0x0004;},
()=>{b2Body.e_sleepFlag = 0x0008;},
()=>{b2Body.e_allowSleepFlag = 0x0010;},
()=>{b2Body.e_bulletFlag = 0x0020;},
()=>{b2Body.e_fixedRotationFlag = 0x0040;},
()=>{b2Body.e_staticType = 1;},
()=>{b2Body.e_dynamicType = 2;},
()=>{b2Body.e_maxTypes = 3;},
()=>{b2BroadPhase.s_validate = false;},
()=>{b2BroadPhase.b2_invalid = b2Settings.USHRT_MAX;},
()=>{b2BroadPhase.b2_nullEdge = b2Settings.USHRT_MAX;},
()=>{b2Contact.e_nonSolidFlag = 0x0001;},
()=>{b2Contact.e_slowFlag = 0x0002;},
()=>{b2Contact.e_islandFlag = 0x0004;},
()=>{b2Contact.e_toiFlag = 0x0008;},
()=>{b2Contact.s_registers = null;},
()=>{b2Contact.s_initialized = false;},
()=>{b2CircleContact.s_evalCP = new b2ContactPoint();},
()=>{b2Shape.s_proxyAABB = new b2AABB();},
()=>{b2Shape.s_syncAABB = new b2AABB();},
()=>{b2Shape.s_resetAABB = new b2AABB();},
()=>{b2Shape.e_unknownShape = -1;},
()=>{b2Shape.e_circleShape = 0;},
()=>{b2Shape.e_polygonShape = 1;},
()=>{b2Shape.e_shapeTypeCount = 2;},
()=>{b2Collision.b2_nullFeature = 0x000000ff;},
()=>{b2Collision.b2CollidePolyTempVec = new b2Vec2();},
()=>{b2ContactFilter.b2_defaultFilter = new b2ContactFilter();},
()=>{b2ContactManager.s_evalCP = new b2ContactPoint();},
()=>{b2Distance.s_p1s = [new b2Vec2(), new b2Vec2(), new b2Vec2()];},
()=>{b2Distance.s_p2s = [new b2Vec2(), new b2Vec2(), new b2Vec2()];},
()=>{b2Distance.s_points = [new b2Vec2(), new b2Vec2(), new b2Vec2()];},
()=>{b2Distance.gPoint = new b2Point();},
()=>{b2Distance.g_GJK_Iterations = 0;},
()=>{b2Joint.e_unknownJoint = 0;},
()=>{b2Joint.e_revoluteJoint = 1;},
()=>{b2Joint.e_prismaticJoint = 2;},
()=>{b2Joint.e_distanceJoint = 3;},
()=>{b2Joint.e_pulleyJoint = 4;},
()=>{b2Joint.e_mouseJoint = 5;},
()=>{b2Joint.e_gearJoint = 6;},
()=>{b2Joint.e_inactiveLimit = 0;},
()=>{b2Joint.e_atLowerLimit = 1;},
()=>{b2Joint.e_atUpperLimit = 2;},
()=>{b2Joint.e_equalLimits = 3;},
()=>{b2Island.s_reportCR = new b2ContactResult();},
()=>{b2Math.b2Vec2_zero = new b2Vec2(0.0, 0.0);},
()=>{b2Math.b2Mat22_identity = new b2Mat22(0, new b2Vec2(1.0, 0.0), new b2Vec2(0.0, 1.0));},
()=>{b2Math.b2XForm_identity = new b2XForm(b2Math.b2Vec2_zero, b2Math.b2Mat22_identity);},
()=>{b2Pair.b2_nullPair = b2Settings.USHRT_MAX;},
()=>{b2Pair.b2_nullProxy = b2Settings.USHRT_MAX;},
()=>{b2Pair.b2_tableCapacity = b2Settings.b2_maxPairs;},
()=>{b2Pair.b2_tableMask = b2Pair.b2_tableCapacity - 1;},
()=>{b2Pair.e_pairBuffered = 0x0001;},
()=>{b2Pair.e_pairRemoved = 0x0002;},
()=>{b2Pair.e_pairFinal = 0x0004;},
()=>{b2PolyAndCircleContact.s_evalCP = new b2ContactPoint();},
()=>{b2PolygonContact.s_evalCP = new b2ContactPoint();},
()=>{b2PolygonDef.s_mat = new b2Mat22();},
()=>{b2PolygonShape.s_computeMat = new b2Mat22();},
()=>{b2PolygonShape.s_sweptAABB1 = new b2AABB();},
()=>{b2PolygonShape.s_sweptAABB2 = new b2AABB();},
()=>{b2PulleyJoint.b2_minPulleyLength = 2.0;},
()=>{b2RevoluteJoint.tImpulse = new b2Vec2();},
()=>{b2Settings.USHRT_MAX = 0x0000ffff;},
()=>{b2Settings.b2_pi = Math.PI;},
()=>{b2Settings.b2_maxManifoldPoints = 2;},
()=>{b2Settings.b2_maxPolygonVertices = 8;},
()=>{b2Settings.b2_maxProxies = 2048;},
()=>{b2Settings.b2_maxPairs = 8 * b2Settings.b2_maxProxies;},
()=>{b2Settings.b2_linearSlop = 0.005;},
()=>{b2Settings.b2_angularSlop = 2.0 / 180.0 * b2Settings.b2_pi;},
()=>{b2Settings.b2_toiSlop = 8.0 * b2Settings.b2_linearSlop;},
()=>{b2Settings.b2_maxTOIContactsPerIsland = 4;},
()=>{b2Settings.b2_velocityThreshold = 1.0;},
()=>{b2Settings.b2_maxLinearCorrection = 0.2;},
()=>{b2Settings.b2_maxAngularCorrection = 8.0 / 180.0 * b2Settings.b2_pi;},
()=>{b2Settings.b2_maxLinearVelocity = 200.0;},
()=>{b2Settings.b2_maxLinearVelocitySquared = b2Settings.b2_maxLinearVelocity * b2Settings.b2_maxLinearVelocity;},
()=>{b2Settings.b2_maxAngularVelocity = 250.0;},
()=>{b2Settings.b2_maxAngularVelocitySquared = b2Settings.b2_maxAngularVelocity * b2Settings.b2_maxAngularVelocity;},
()=>{b2Settings.b2_contactBaumgarte = 0.2;},
()=>{b2Settings.b2_timeToSleep = 0.5;},
()=>{b2Settings.b2_linearSleepTolerance = 0.01;},
()=>{b2Settings.b2_angularSleepTolerance = 2.0 / 180.0;},
()=>{b2TimeOfImpact.s_p1 = new b2Vec2();},
()=>{b2TimeOfImpact.s_p2 = new b2Vec2();},
()=>{b2TimeOfImpact.s_xf1 = new b2XForm();},
()=>{b2TimeOfImpact.s_xf2 = new b2XForm();},
()=>{b2World.s_xf = new b2XForm();},
()=>{b2World.m_positionCorrection = false;},
()=>{b2World.m_warmStarting = false;},
()=>{b2World.m_continuousPhysics = false;}
];
for(let __r=0;__r<20&&__post.length;__r++){const __left=[];for(const f of __post){try{f()}catch(e){__left.push(f);globalThis.__lastErr=e;globalThis.__lastF=f.toString()}}__post.length=0;__post.push(...__left)}
if(__post.length)throw new Error('b2 static init failed: '+(globalThis.__lastErr&&globalThis.__lastErr.message)+' @ '+globalThis.__lastF);
const reg=new Map();let nid=1;
function wf(s){return s.__w||new Fx(s)}
function wb(b){return b.__w||new Bd(b)}
const NUL={id:0,GetNext(){return NUL},get_next(){return NUL},get_contact(){return NUL},get_other(){return NUL},IsSensor(){return false}};
b2Vec2.prototype.get_x=function(){return this.x};
b2Vec2.prototype.get_y=function(){return this.y};
b2Vec2.prototype.set_x=function(v){this.x=v};
b2Vec2.prototype.set_y=function(v){this.y=v};
b2AABB.prototype.get_lowerBound=function(){return this.lowerBound};
b2AABB.prototype.get_upperBound=function(){return this.upperBound};
class FilterD{constructor(){this.categoryBits=1;this.maskBits=65535;this.groupIndex=0}
 get_categoryBits(){return this.categoryBits}get_maskBits(){return this.maskBits}get_groupIndex(){return this.groupIndex}
 set_categoryBits(v){this.categoryBits=v}set_maskBits(v){this.maskBits=v}set_groupIndex(v){this.groupIndex=v}}
class Fx{
 constructor(s){this.s=s;this.id=nid++;s.__w=this;reg.set(this.id,this)}
 IsSensor(){return this.s.m_isSensor}
 SetSensor(v){this.s.m_isSensor=!!v}
 GetBody(){return wb(this.s.m_body)}
 GetNext(){const n=this.s.m_next;return n?wf(n):NUL}
 GetFilterData(){const f=this.s.m_filter;if(!this.fd)this.fd=new FilterD();this.fd.categoryBits=f.categoryBits;this.fd.maskBits=f.maskBits;this.fd.groupIndex=f.groupIndex;return this.fd}
 SetFriction(v){this.s.m_friction=v}
 GetFriction(){return this.s.m_friction}
 GetRestitution(){return this.s.m_restitution}
 SetRestitution(v){this.s.m_restitution=v}
 TestPoint(p){return this.s.TestPoint(this.s.m_body.m_xf,p)}
 GetAABB(){const a=this.aabb||(this.aabb=new b2AABB());this.s.ComputeAABB(a,this.s.m_body.m_xf);return a}
}
class Ct{
 constructor(c){this.c=c;this.id=nid++;c.__w=this}
 IsTouching(){return this.c.GetManifoldCount()>0}
 IsEnabled(){return true}
 GetFixtureA(){return wf(this.c.m_shape1)}
 GetFixtureB(){return wf(this.c.m_shape2)}
 GetRestitution(){return this.c.m_restitution}
 GetFriction(){return this.c.m_friction}
 ResetFriction(){this.c.m_friction=Math.sqrt(this.c.m_shape1.m_friction*this.c.m_shape2.m_friction)}
 GetManifold(){const m=this.c.GetManifolds();return{get_pointCount(){return m&&m[0]?m[0].pointCount:0}}}
 GetWorldManifold(wm){const c=this.c,ms=c.GetManifolds();const m=ms&&c.GetManifoldCount()>0?ms[0]:null;if(!m){wm.n.Set(0,0);wm.k=0;return}wm.n.Set(m.normal.x,m.normal.y);wm.k=m.pointCount;const b1=c.m_shape1.m_body,b2=c.m_shape2.m_body;for(let i=0;i<m.pointCount&&i<2;i++){const p1=b1.GetWorldPoint(m.points[i].localPoint1),p2=b2.GetWorldPoint(m.points[i].localPoint2);wm.p[i].Set((p1.x+p2.x)/2,(p1.y+p2.y)/2)}}
}
class Ed{
 constructor(e){this.e=e;this.id=-1;e.__w=this}
 get_other(){return wb(this.e.other)}
 get_contact(){const c=this.e.contact;return c.__w||new Ct(c)}
 get_next(){const n=this.e.next;return n?(n.__w||new Ed(n)):NUL}
}
class Bd{
 constructor(b){this.b=b;this.id=nid++;b.__w=this;reg.set(this.id,this)}
 GetPosition(){return this.b.m_xf.position}
 GetAngle(){return this.b.GetAngle()}
 GetLinearVelocity(){return this.b.m_linearVelocity}
 SetLinearVelocity(v){this.b.m_linearVelocity.x=v.x;this.b.m_linearVelocity.y=v.y}
 GetAngularVelocity(){return this.b.m_angularVelocity}
 SetAngularVelocity(w){this.b.m_angularVelocity=w}
 GetMass(){return this.b.m_mass}
 GetInertia(){const c=this.b.m_sweep.localCenter;return this.b.m_I+this.b.m_mass*(c.x*c.x+c.y*c.y)}
 GetWorldCenter(){return this.b.m_sweep.c}
 GetWorldPoint(p){return this.b.GetWorldPoint(p)}
 GetLocalPoint(p){return this.b.GetLocalPoint(p)}
 GetType(){return this.b.IsStatic()?0:2}
 SetTransform(p,a){this.b.SetXForm(p,a)}
 SetAwake(f){if(f)this.b.WakeUp();else this.b.PutToSleep()}
 SetSleepingAllowed(f){this.b.AllowSleeping(f)}
 SetLinearDamping(v){this.b.m_linearDamping=v}
 SetAngularDamping(v){this.b.m_angularDamping=v}
 ApplyLinearImpulse(i,p){this.b.ApplyImpulse(i,p)}
 GetFixtureList(){const s=this.b.m_shapeList;return s?wf(s):NUL}
 GetContactList(){const e=this.b.m_contactList;return e?(e.__w||new Ed(e)):NUL}
 GetMassData(md){const b=this.b,c=b.m_sweep.localCenter;md.mass=b.m_mass;md.I=b.m_I+b.m_mass*(c.x*c.x+c.y*c.y);md.center.Set(c.x,c.y)}
 SetMassData(md){const m=new b2MassData();m.mass=md.mass;m.center.Set(md.center.x,md.center.y);m.I=md.I-md.mass*(md.center.x*md.center.x+md.center.y*md.center.y);this.b.SetMass(m)}
 SetFixedGravity(sx,sy){this.b.gsx=sx;this.b.gsy=sy}
 SetVelocityOverride(x,y){this.b.ovx=x===undefined?NaN:x;this.b.ovy=y===undefined?NaN:y}
 SetMaxVelocity(x,y){this.b.mxx=x===undefined?NaN:x;this.b.mxy=y===undefined?NaN:y}
}
class MD{
 constructor(){this.mass=0;this.I=0;this.center=new b2Vec2(0,0)}
 get_mass(){return this.mass}get_I(){return this.I}get_center(){return this.center}
 set_mass(v){this.mass=v}set_I(v){this.I=v}set_center(v){this.center=new b2Vec2(v.x,v.y)}
}
class BodyDef{
 constructor(){this.type=0;this.position=new b2Vec2(0,0);this.angle=0;this.fixedRotation=false;this.linearDamping=0;this.angularDamping=0;this.bullet=false;this.gravityScale=1}
 set_type(v){this.type=v}set_position(v){this.position=new b2Vec2(v.x,v.y)}set_angle(v){this.angle=v}set_fixedRotation(v){this.fixedRotation=v}
 set_linearDamping(v){this.linearDamping=v}set_angularDamping(v){this.angularDamping=v}set_bullet(v){this.bullet=v}set_gravityScale(v){this.gravityScale=v}
}
class FixDef{
 constructor(){this.shape=null;this.density=0;this.isSensor=false;this.friction=.2;this.restitution=0;this.filter=new FilterD()}
 set_shape(v){this.shape=v}set_density(v){this.density=v}set_isSensor(v){this.isSensor=v}set_friction(v){this.friction=v}set_restitution(v){this.restitution=v}get_filter(){return this.filter}
}
function hull(pts){
 const p=pts.map(q=>[q[0],q[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),u=[];
 for(let i=0;i<p.length;i++){if(i&&p[i][0]===p[i-1][0]&&p[i][1]===p[i-1][1])continue;u.push(p[i])}
 if(u.length<3)return u;
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo=[];for(const q of u){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}
 const up=[];for(let i=u.length-1;i>=0;i--){const q=u[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}
 lo.pop();up.pop();return lo.concat(up)}
class PolyS{
 constructor(){this.pts=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]}
 SetAsBox(hx,hy){this.pts=[[-hx,-hy],[hx,-hy],[hx,hy],[-hx,hy]]}
 SetPts(pts){let h=hull(pts);if(h.length<3){const q=pts[0]||[0,0];h=[[q[0]-.01,q[1]-.01],[q[0]+.01,q[1]-.01],[q[0]+.01,q[1]+.01],[q[0]-.01,q[1]+.01]]}if(h.length>8)h=h.slice(0,8);this.pts=h}
}
class CirS{constructor(){this.r=0;this.p=new b2Vec2(0,0)}set_m_radius(v){this.r=v}set_m_p(v){this.p=new b2Vec2(v.x,v.y)}}
class WM{constructor(){this.n=new b2Vec2(0,0);this.p=[new b2Vec2(0,0),new b2Vec2(0,0)];this.k=0}get_normal(){return this.n}get_points(i){return this.p[i]}}
class JFilter{constructor(){this.ShouldCollide=null}}
class JointW{constructor(j,rope){this.j=j;this.rope=!!rope;this.id=nid++}}
class World{
 constructor(g,bb){
  const a=new b2AABB();bb=bb||[-500,-500,500,500];a.lowerBound.Set(bb[0],bb[1]);a.upperBound.Set(bb[2],bb[3]);
  this.w=new b2World(a,new b2Vec2(g.x,g.y),true);
  this.joints=[];this.w.__w=this
 }
 SetContactAdd(fn){
  this.w.SetContactListener({Add:p=>fn(wf(p.shape1).id,wf(p.shape2).id,p.position),Persist(){},Remove(){},Result(){}})
 }
 SetContactFilter(f){
  const cf=new b2ContactFilter();
  cf.ShouldCollide=(s1,s2)=>f.ShouldCollide(wf(s1).id,wf(s2).id);
  this.w.SetContactFilter(cf)
 }
 CreateBody(d){
  const bd=new b2BodyDef();bd.position.Set(d.position.x,d.position.y);bd.angle=d.angle;bd.fixedRotation=d.fixedRotation;
  bd.linearDamping=d.linearDamping;bd.angularDamping=d.angularDamping;bd.isBullet=d.bullet;bd.allowSleep=true;
  const b=this.w.CreateBody(bd),w=new Bd(b);b.gsx=b.gsy=d.gravityScale;return w}
 DestroyBody(w){
  const ids=[];
  for(let s=w.b.m_shapeList;s;s=s.m_next)ids.push(wf(s).id);
  this.joints=this.joints.filter(q=>q.j.m_body1!==w.b&&q.j.m_body2!==w.b);
  this.w.DestroyBody(w.b);
  ids.forEach(i=>reg.delete(i));
  reg.delete(w.id)}
 Step(dt){this.w.Step(dt,10)}
 ClearForces(){}
 AddJoint(o){
  const A=o.A.b,Bb=o.Bd.b,V=(x,y)=>new b2Vec2(x,y);
  const wa=A.GetWorldPoint(V(o.la[0],o.la[1])),wb=Bb.GetWorldPoint(V(o.lb[0],o.lb[1]));
  let jd,rope=false;
  if(o.t==='rev'){
   jd=new b2RevoluteJointDef();jd.body1=A;jd.body2=Bb;jd.localAnchor1.Set(o.la[0],o.la[1]);jd.localAnchor2.Set(o.lb[0],o.lb[1]);
   jd.referenceAngle=Bb.GetAngle()-A.GetAngle();jd.enableLimit=!!o.lim;jd.lowerAngle=o.lo||0;jd.upperAngle=o.hi||0;
   jd.enableMotor=!!o.mot;jd.motorSpeed=o.spd||0;jd.maxMotorTorque=o.mt===undefined?0:o.mt}
  else if(o.t==='pri'){
   jd=new b2PrismaticJointDef();jd.body1=A;jd.body2=Bb;jd.localAnchor1.Set(o.la[0],o.la[1]);jd.localAnchor2.Set(o.lb[0],o.lb[1]);
   const ang=A.GetAngle(),c=Math.cos(-ang),s=Math.sin(-ang);
   jd.localAxis1.Set(c*o.ax[0]-s*o.ax[1],s*o.ax[0]+c*o.ax[1]);
   jd.referenceAngle=o.ref!==undefined?o.ref:Bb.GetAngle()-A.GetAngle();
   jd.enableLimit=!!o.lim;jd.lowerTranslation=o.lo||0;jd.upperTranslation=o.hi||0;
   jd.enableMotor=!!o.mot;jd.motorSpeed=o.spd||0;jd.maxMotorForce=o.mf===undefined?0:o.mf}
  else if(o.t==='dis'){
   jd=new b2DistanceJointDef();jd.body1=A;jd.body2=Bb;jd.localAnchor1.Set(o.la[0],o.la[1]);jd.localAnchor2.Set(o.lb[0],o.lb[1]);
   jd.length=o.len!==undefined?o.len:Math.hypot(wa.x-wb.x,wa.y-wb.y);jd.frequencyHz=o.hz||0;jd.dampingRatio=o.dr||0;rope=!!o.rope}
  else{
   jd=new b2PulleyJointDef();
   jd.Initialize(A,Bb,V(o.g1[0],o.g1[1]),V(o.g2[0],o.g2[1]),wa,wb,o.ratio===undefined?1:o.ratio)}
  jd.collideConnected=!!o.cc;
  const j=this.w.CreateJoint(jd);
  if(rope){j.m_rope=true}
  const jw=new JointW(j,rope);this.joints.push(jw);return jw}
 RemoveJoint(jw){this.w.DestroyJoint(jw.j);this.joints=this.joints.filter(q=>q!==jw)}
 CreateFixture(body,fd){
  const sh=fd.shape;let def;
  if(sh instanceof CirS){def=new b2CircleDef();def.radius=sh.r;def.localPosition.Set(sh.p.x,sh.p.y)}
  else{def=new b2PolygonDef();def.vertexCount=sh.pts.length;def.vertices=sh.pts.map(q=>new b2Vec2(q[0],q[1]))}
  def.density=fd.density;def.friction=fd.friction;def.restitution=fd.restitution;def.isSensor=fd.isSensor;
  def.filter.categoryBits=fd.filter.categoryBits;def.filter.maskBits=fd.filter.maskBits;def.filter.groupIndex=fd.filter.groupIndex;
  const s=body.b.CreateShape(def);body.b.SetMassFromShapes();return wf(s)}
}
Bd.prototype.Refilter=function(){const b=this.b;for(let s=b.m_shapeList;s;s=s.m_next)s.RefilterProxy(b.m_world.m_broadPhase,b.m_xf)};
Bd.prototype.CreateFixture=function(fd){return this.b.m_world.__w.CreateFixture(this,fd)};
const FAC={
 b2Vec2,b2MassData:MD,b2BodyDef:BodyDef,b2FixtureDef:FixDef,b2PolygonShape:PolyS,b2CircleShape:CirS,b2WorldManifold:WM,
 b2World:World,b2Fixture:Fx,b2Body:Bd,JSContactFilter:JFilter,b2_dynamicBody:2,b2_staticBody:0,
 getPointer(o){return o?o.id:0},
 wrapPointer(p){return p?reg.get(p)||NUL:NUL},
 destroy(){}
};
const __createWorld=World;
window.Box2D=()=>Promise.resolve(FAC);

})();
