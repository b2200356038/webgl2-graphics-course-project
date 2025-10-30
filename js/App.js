let p_x = 0.0;
let p_y = 0.0;
let rotate_flag = false;
let drag_flag = false;
let p_x0 = 0.0;
let p_y0 = 0.0;
let delta_x;
let delta_y;

let move_fw = false;
let move_bw = false;
let move_rw = false;
let move_lw = false;
let move_uw = false;
let move_dw = false;
let speed = 0.0;
const speed_max = 0.15;
const speed_step = 0.015;


const engine = new Engine();
const world = new CANNON.World();
const bodyMap = new Map();

window.onload = async function init() {
    engine.canvas.onmousemove = function(event){
        const rect = engine.canvas.getBoundingClientRect();
        p_x = (event.clientX - rect.left - rect.width/2) / (rect.width/2);
        p_y = (event.clientY - rect.top - rect.height/2) / (rect.height/2);
    };


    document.addEventListener('keydown', function(event) {
        switch (event.key) {
            case 'W':
            case 'w':
                move_fw = true;
                break;
            case 'S':
            case 's':
                move_bw = true;
                break;
            case 'A':
            case 'a':
                move_lw = true;
                break;
            case 'D':
            case 'd':
                move_rw = true;
                break;
            case 'E':
            case 'e':
                move_uw = true;
                break;
            case 'Q':
            case 'q':
                move_dw = true;
                break;
        }
    });
    document.addEventListener('keyup', function(event) {
        switch (event.key) {
            case 'W':
            case 'w':
                move_fw = false;
                speed = 0.0;
                break;
            case 'S':
            case 's':
                move_bw = false;
                speed = 0.0;
                break;
            case 'A':
            case 'a':
                move_lw = false;
                speed = 0.0;
                break;
            case 'D':
            case 'd':
                move_rw = false;
                speed = 0.0;
                break;
            case 'E':
            case 'e':
                move_uw = false;
                speed = 0.0;
                break;
            case 'Q':
            case 'q':
                move_dw = false;
                speed = 0.0;
                break;
        }
    });

    document.addEventListener('mousedown', function(event) {
        if(event.button === 0){
            if(drag_flag) return;
            p_x0 = p_x;
            p_y0 = p_y;
            rotate_flag = true;
        }
        else if(event.button === 2){
            if(rotate_flag) return;
            p_x0 = p_x;
            p_y0 = p_y;
            drag_flag = true;
        }
    });

    document.addEventListener('mouseup', function(event) {
        delta_x = 0.0;
        delta_y = 0.0;
        p_x0 = 0.0;
        p_y0 = 0.0;
        if(event.button === 0){
            rotate_flag = false;
        }
        else if(event.button === 2){
            drag_flag = false;
        }
    });

    engine.canvas.addEventListener('contextmenu', function(event) {
        event.preventDefault();
    });

    window.addEventListener('wheel', function(event) {
        engine.camera.translateCameraViewplane(0, 0, event.deltaY * 0.001)
        event.preventDefault();
    }, { passive: false });


    window.onresize = function() {
        engine.canvas.height = window.innerHeight;
        engine.canvas.width = window.innerWidth;
        engine.gl.viewport( 0, 0, engine.canvas.width, engine.canvas.height );
        engine.camera.updateAspect( engine.canvas.width / engine.canvas.height);
    };
}


const render = function(){
    if(drag_flag){
        delta_x = p_x - p_x0;
        delta_y = p_y - p_y0;
        p_x0 = p_x;
        p_y0 = p_y;
        engine.camera.translateCameraViewplane(delta_x*4, delta_y*4, 0)
    }
    else if(rotate_flag){
        delta_x = p_x - p_x0;
        delta_y = p_y - p_y0;
        p_x0 = p_x;
        p_y0 = p_y;
        let theta = delta_x * Math.PI/2.0;
        let phi = delta_y * Math.PI/2.0;

        engine.camera.rotateCamera(theta, phi);
    }
    if(move_fw){
        speed = Math.min(speed+speed_step, speed_max);
        engine.camera.translateCameraFirstPerson(0, 0, speed);
    }else if(move_bw){
        speed = Math.min(speed+speed_step, speed_max);
        engine.camera.translateCameraFirstPerson(0, 0, -speed);
    }
    if(move_rw){
        speed = Math.min(speed+speed_step, speed_max);
        engine.camera.translateCameraFirstPerson(speed, 0, 0);
    }else if(move_lw){
        speed = Math.min(speed+speed_step, speed_max);
        engine.camera.translateCameraFirstPerson(-speed, 0, 0);
    }
    if(move_uw){
        speed = Math.min(speed+speed_step, speed_max);
        engine.camera.translateCameraFirstPerson(0,speed, 0);
    }else if(move_dw){
        speed = Math.min(speed+speed_step, speed_max);
        engine.camera.translateCameraFirstPerson(0,-speed, 0);
    }

    let body1 = bodyMap.get("domino1_body");

    engine.getMeshFromScene("domino1").setTranslate(body1.position.x, body1.position.y, body1.position.z);
    engine.getMeshFromScene("domino1").setRotation(body1.quaternion.x, body1.quaternion.y, body1.quaternion.z);

    world.step(1.0 / 60.0);
    engine.drawScene();
    requestAnimFrame(render);
}

async function main() {
    engine.camera.setCameraPosition(0,0,-5);
    engine.camera.setLookAtPosition(0,0,0);

    const plantShaderFunction = function (mesh, _material, index, count){
        let glProgram = this.getActiveShaderProgram().program;
        let GL = this.gl;
        let VBOs = mesh.VBO_container;

        GL.bindBuffer( GL.ARRAY_BUFFER, VBOs.vBuffer);
        GL.vertexAttribPointer( VBOs.vPositionLocation, 3, GL.FLOAT, false, 0, 0 );
        GL.enableVertexAttribArray( VBOs.vPositionLocation );

        GL.bindBuffer(GL.ARRAY_BUFFER, VBOs.normal_buffer);
        GL.vertexAttribPointer(VBOs.normalLocation, 3, GL.FLOAT, false, 0, 0);
        GL.enableVertexAttribArray(VBOs.normalLocation);

        GL.bindBuffer( GL.ARRAY_BUFFER, VBOs.texBuffer);
        GL.vertexAttribPointer( VBOs.textCoordLocation, 2, GL.FLOAT, false, 0, 0 );
        GL.enableVertexAttribArray( VBOs.textCoordLocation );


        GL.activeTexture(GL.TEXTURE0);
        GL.bindTexture(GL.TEXTURE_2D, VBOs.texture);
        GL.texImage2D(GL.TEXTURE_2D, 0, GL.RGB, GL.RGB, GL.UNSIGNED_BYTE, _material.texture);
        GL.generateMipmap(GL.TEXTURE_2D);

        GL.activeTexture(GL.TEXTURE1);
        GL.bindTexture(GL.TEXTURE_2D, VBOs.normal_map_image);
        GL.texImage2D(GL.TEXTURE_2D, 0, GL.RGB, GL.RGB, GL.UNSIGNED_BYTE, _material.normalMap);
        GL.generateMipmap(GL.TEXTURE_2D);

        const lc = 4;
        let lg = mesh.light_container.getAllLights();
        let ambient = [];
        let diffuses = [];
        let speculars = [];
        let light_positions = [];
        let target_positions = [];
        let cutoffs = [];

        for (let i = 0; i < lg.length; i++) {
            const light = lg[i];
            const lt = light.getType();
            if(lt === Light.AMBIENT){
                ambient.push(...mult([..._material.Ka, 1.0], [...light.getAmbient(), 1.0]));
            }
            else if(lt === Light.POINT){
                diffuses.push(...light.getDiffuse(), 1.0);
                speculars.push(...light.getSpecular(), 1.0);
                light_positions.push(...light.getPosition(), 1.0);
                target_positions.push(0,0,0,1);
                cutoffs.push(-1);
            }
            else if(lt === Light.SPOT){
                diffuses.push(...mult([..._material.Kd, 1.0], [...light.getDiffuse(), 1.0]));
                speculars.push(...mult([..._material.Ks, 1.0], [...light.getSpecular(), 1.0]));
                light_positions.push(...light.getPosition(), 1.0);
                target_positions.push(...light.getTarget(), 1.0);
                cutoffs.push(light.getCutoffAngle());
            }
        }
        while(diffuses.length < lc*4) {
            diffuses.push(0.0);
        }
        while(speculars.length < lc*4) {
            speculars.push(0.0);
        }
        while(light_positions.length < lc*4) {
            light_positions.push(0.0);
        }
        while(target_positions.length < lc*4) {
            target_positions.push(0.0);
        }
        while(cutoffs.length < lc) {
            cutoffs.push(-1.0);
        }

        GL.uniform4fv(VBOs.ambientLocation,  new Float32Array(ambient));
        GL.uniform4fv(VBOs.diffuseLocation,  new Float32Array(diffuses));
        GL.uniform4fv(VBOs.specularLocation, new Float32Array(speculars));
        GL.uniform1f(VBOs.shininessLocation, _material.Ns);
        GL.uniform4fv(VBOs.lightPositionLocation, new Float32Array(light_positions));
        GL.uniform4fv(VBOs.targetPositionLocation, new Float32Array(target_positions));
        GL.uniform1fv(VBOs.cutOffLocation, new Float32Array(cutoffs));

        GL.uniformMatrix4fv( VBOs.transformLocation, true, mesh.getTransform() );
        GL.uniformMatrix4fv( VBOs.modelViewMatrixLoc, true, this.camera.getModelViewMatrix() );
        GL.uniformMatrix4fv( VBOs.projectionMatrixLoc, true, this.camera.getPerspectiveMatrix() );

        GL.drawArrays( GL.TRIANGLES, index, count);

        GL.disableVertexAttribArray(VBOs.vPositionLocation);
        GL.disableVertexAttribArray(VBOs.normalLocation);
        GL.disableVertexAttribArray(VBOs.textCoordLocation);

    }.bind(engine);

    const plantShaderFunction_init = function (_faces, _normals, _texture_points, mesh){
        let glProgram = this.getActiveShaderProgram().program;
        let GL = this.gl;

        let VBO = {
            vPositionLocation: GL.getAttribLocation( glProgram, "vPosition" ),
            normalLocation: GL.getAttribLocation( glProgram, "vNormal" ),
            textCoordLocation: GL.getAttribLocation( glProgram, "a_texCoord" ),

            textureLocation: GL.getUniformLocation( glProgram, "uTexture" ),
            normalMapLocation: GL.getUniformLocation( glProgram, "uNormalMap" ),

            modelViewMatrixLoc: GL.getUniformLocation( glProgram, "modelViewMatrix" ),
            projectionMatrixLoc: GL.getUniformLocation( glProgram, "projectionMatrix" ),
            transformLocation: GL.getUniformLocation( glProgram, "transform" ),

            lightPositionLocation: GL.getUniformLocation( glProgram, "lightPosition" ),
            targetPositionLocation: GL.getUniformLocation( glProgram, "targetPosition" ),
            cutOffLocation: GL.getUniformLocation( glProgram, "u_cutoff" ),

            shininessLocation: GL.getUniformLocation( glProgram, "shininess" ),
            ambientLocation: GL.getUniformLocation( glProgram, "ambientProduct" ),
            diffuseLocation: GL.getUniformLocation( glProgram, "diffuseProduct" ),
            specularLocation: GL.getUniformLocation( glProgram, "specularProduct" ),

            vBuffer: GL.createBuffer(),
            normal_buffer: GL.createBuffer(),
            texBuffer: GL.createBuffer(),
            texture: GL.createTexture(),
            normal_map_image: GL.createTexture(),
        };

        GL.bindBuffer(GL.ARRAY_BUFFER, VBO.vBuffer);
        GL.bufferData(GL.ARRAY_BUFFER, _faces, GL.STATIC_DRAW);

        GL.bindBuffer(GL.ARRAY_BUFFER, VBO.normal_buffer);
        GL.bufferData(GL.ARRAY_BUFFER, _normals, GL.STATIC_DRAW);

        GL.bindBuffer(GL.ARRAY_BUFFER, VBO.texBuffer);
        GL.bufferData(GL.ARRAY_BUFFER, _texture_points, GL.STATIC_DRAW);

        GL.activeTexture(GL.TEXTURE0);
        GL.bindTexture(GL.TEXTURE_2D, VBO.texture);
        GL.uniform1i(VBO.textureLocation, 0);
        GL.pixelStorei(GL.UNPACK_FLIP_Y_WEBGL, true);

        GL.activeTexture(GL.TEXTURE1);
        GL.bindTexture(GL.TEXTURE_2D, VBO.normal_map_image);
        GL.uniform1i(VBO.normalMapLocation, 1);
        GL.pixelStorei(GL.UNPACK_FLIP_Y_WEBGL, true);

        Object.assign(mesh.VBO_container, VBO);
    }.bind(engine);

    const defaultShaderFunction = function (mesh, _material, index, count) {
        let glProgram = this.getActiveShaderProgram().program;
        let GL = this.gl;

        GL.bindBuffer(GL.ARRAY_BUFFER, mesh.VBO_container.vBuffer);
        GL.vertexAttribPointer(mesh.VBO_container.positionLocation, 3, GL.FLOAT, false, 0, 0);
        GL.enableVertexAttribArray(mesh.VBO_container.positionLocation);

        GL.bindBuffer(GL.ARRAY_BUFFER, mesh.VBO_container.nBuffer);
        GL.vertexAttribPointer(mesh.VBO_container.normalLocation, 3, GL.FLOAT, false, 0, 0);
        GL.enableVertexAttribArray(mesh.VBO_container.normalLocation);

        GL.uniform4f(mesh.VBO_container.diffuseLocation, 0, 0, 0, 1);
        GL.uniform3f(mesh.VBO_container.lightPositionLocation, 0, 0, 0);
        let l;
        for (let i = 0; i < mesh.light_container.getAllLights().length; i++) {
            l = mesh.light_container.getAllLights()[i];
            if(l.getType() === Light.POINT || l.getType() === Light.SPOT){
                GL.uniform4f(mesh.VBO_container.diffuseLocation, ...l.getDiffuse(), 1.0);
                GL.uniform3f(mesh.VBO_container.lightPositionLocation, ...l.getPosition());
                break;
            }
        }

        GL.uniformMatrix4fv(mesh.VBO_container.transformLocation, true, mesh.getTransform());
        GL.uniformMatrix4fv(mesh.VBO_container.MVMLocation, true, this.camera.getModelViewMatrix());
        GL.uniformMatrix4fv(mesh.VBO_container.PMLocation, true, this.camera.getPerspectiveMatrix());
        GL.uniform4f(mesh.VBO_container.colorLocation, _material.r, _material.g, _material.b, _material.a);

        if (_material.wireframe) {
            GL.drawArrays(GL.LINES, index, count);
        } else {
            GL.drawArrays(GL.TRIANGLES, index, count);
        }

        GL.disableVertexAttribArray(mesh.VBO_container.positionLocation);
        GL.disableVertexAttribArray(mesh.VBO_container.normalLocation);
    }.bind(engine);

    const defaultShaderFunction_init = function (_faces, _normals, _texture_points, mesh) {
        let glProgram = this.getActiveShaderProgram().program;
        let GL = this.gl;

        let VBO = {
            positionLocation: undefined,
            transformLocation: undefined,
            MVMLocation: undefined,
            PMLocation: undefined,
            colorLocation: undefined,
            vBuffer: undefined,

            normalLocation: undefined,
            nBuffer: undefined,
            lightPositionLocation: undefined,
            diffuseLocation: undefined
        };

        VBO.positionLocation  = GL.getAttribLocation(glProgram, "vPosition");
        VBO.transformLocation = GL.getUniformLocation(glProgram, "transformMatrix");
        VBO.MVMLocation       = GL.getUniformLocation(glProgram, "modelViewMatrix");
        VBO.PMLocation        = GL.getUniformLocation(glProgram, "projectionMatrix");
        VBO.colorLocation     = GL.getUniformLocation(glProgram, "fColor");


        VBO.normalLocation        = GL.getAttribLocation(glProgram, "vNormal");
        VBO.lightPositionLocation = GL.getUniformLocation(glProgram, "light_pos");
        VBO.diffuseLocation       = GL.getUniformLocation(glProgram, "diffuse");

        VBO.vBuffer = GL.createBuffer();
        GL.bindBuffer(GL.ARRAY_BUFFER, VBO.vBuffer);
        GL.bufferData(GL.ARRAY_BUFFER, _faces, GL.STATIC_DRAW);

        VBO.nBuffer = GL.createBuffer();
        GL.bindBuffer(GL.ARRAY_BUFFER, VBO.nBuffer);
        GL.bufferData(GL.ARRAY_BUFFER, _normals, GL.STATIC_DRAW);

        Object.assign(mesh.VBO_container, VBO);
    }.bind(engine);

    await engine.addShaders(
        "default",
        "./shaders/defaultVertexShader.glsl",
        "./shaders/defaultFragmentShader.glsl",
        defaultShaderFunction,
        defaultShaderFunction_init
    );

    await engine.addShaders(
        "deneme-shader1",
        "./shaders/vertexShader1.glsl",
        "./shaders/fragmentShader1.glsl",
        plantShaderFunction,
        plantShaderFunction_init
    );

    world.gravity.set(0, -9.82, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver = new CANNON.GSSolver;
    world.allowSleep = true;


    const zemin_data = await loadOBJ("./resources/zemin.obj");
    const zemin_mesh = new Mesh("zemin_mesh", "default", zemin_data._faces, zemin_data._normals, zemin_data._texture_points, zemin_data._material_face_map);

    const domino1_data = await loadOBJ("./resources/domino1.obj");
    const domino1_mesh = new Mesh("domino1", "deneme-shader1", domino1_data._faces, domino1_data._normals, domino1_data._texture_points, domino1_data._material_face_map);

    const boxShape = new CANNON.Box(new CANNON.Vec3(...domino1_mesh.getDimensions().map((value) => value / 2)));

    const domino1_body = new CANNON.Body({
        mass: 1,
        position: new CANNON.Vec3(0, 0, 0)
    });
    domino1_body.addShape(boxShape);
    bodyMap.set("domino1_body", domino1_body);

    world.addBody(domino1_body);

    engine.addMeshToScene(domino1_mesh);
    engine.addMeshToScene(zemin_mesh);

    let light1 = new Light(Light.AMBIENT, "ambient1");
    light1.setAmbient(0.6, 0, 0);

    domino1_mesh.light_container.addLight(light1);
    zemin_mesh.light_container.addLight(light1);

    render();
}


main();